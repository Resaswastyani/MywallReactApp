"use client";

import { useCallback, useEffect, useState } from "react";
import Composer from "./Composer";
import PostItem from "./PostItem";
import { WallTabs } from "./WallTabs";
import { PAGE_SIZE } from "@/lib/constants";
import { fetchPosts, mergePosts } from "@/lib/posts";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Post } from "@/lib/types";

type LiveStatus = "connecting" | "live" | "offline";

const STATUS_LABEL: Record<LiveStatus, string> = {
  connecting: "Connecting...",
  live: "Live",
  offline: "Offline",
};

const STATUS_DOT: Record<LiveStatus, string> = {
  connecting: "bg-[#e2c822]",
  live: "bg-[#42b72a]",
  offline: "bg-[#bbb]",
};

export default function Wall({
  ownerName,
  initialPosts,
  initialError,
}: {
  ownerName: string;
  initialPosts: Post[];
  initialError: string | null;
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [error, setError] = useState(initialError);
  const [hasMore, setHasMore] = useState(initialPosts.length >= PAGE_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);
  const [status, setStatus] = useState<LiveStatus>("connecting");
  const [freshIds, setFreshIds] = useState<ReadonlySet<string>>(() => new Set());

  const ownerFirstName = ownerName.split(" ")[0] || ownerName;

  const receive = useCallback((incoming: Post[], highlight = false) => {
    if (incoming.length === 0) return;
    setPosts((current) => mergePosts(current, incoming));
    if (highlight) {
      setFreshIds((current) => new Set([...current, ...incoming.map((p) => p.id)]));
    }
  }, []);

  // Live feed: new posts from anyone appear instantly, deleted ones disappear.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = getSupabase();
    let active = true;

    const channel = supabase
      .channel(`wall-posts-${crypto.randomUUID()}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "posts" }, (payload) => {
        receive([payload.new as Post], true);
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "posts" }, (payload) => {
        const id = (payload.old as Partial<Post>).id;
        if (id) setPosts((current) => current.filter((p) => p.id !== id));
      })
      .subscribe((state) => {
        if (!active) return;
        if (state === "SUBSCRIBED") {
          setStatus("live");
          // Catch up on anything posted while the socket was connecting or offline.
          fetchPosts().then(({ posts: latest, error: fetchError }) => {
            if (!active) return;
            if (fetchError) return;
            setError(null);
            receive(latest);
          });
        } else if (state === "CHANNEL_ERROR" || state === "TIMED_OUT" || state === "CLOSED") {
          setStatus("offline");
        }
      });

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [receive]);

  async function loadOlder() {
    const oldest = posts[posts.length - 1];
    if (!oldest) return;
    setLoadingMore(true);
    const { posts: older, error: fetchError } = await fetchPosts(oldest.created_at);
    setLoadingMore(false);
    if (fetchError) {
      setError(fetchError);
      return;
    }
    receive(older);
    setHasMore(older.length >= PAGE_SIZE);
  }

  return (
    <div>
      <WallTabs>
        {isSupabaseConfigured && (
          <span className="flex items-center gap-1.5 text-[11px] text-fb-gray" title="New posts appear without refreshing">
            <span className={`inline-block size-2 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
            {STATUS_LABEL[status]}
          </span>
        )}
      </WallTabs>

      {!isSupabaseConfigured && (
        <div className="mb-3 border border-fb-yellow-border bg-fb-yellow px-3 py-2 text-[12px] text-fb-text">
          <strong>Supabase is not connected yet.</strong> Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code> (see README) and restart the dev
          server.
        </div>
      )}

      <Composer ownerFirstName={ownerFirstName} onPosted={(post) => receive([post], true)} />

      {error && (
        <p role="alert" className="mt-3 border border-[#dd3c10] bg-[#ffebe8] px-3 py-2 text-[12px] text-fb-text">
          Could not load the wall: {error}
        </p>
      )}

      <h2 className="mt-4 flex items-baseline justify-between border-b border-fb-blue-light pb-1 text-[11px] font-bold text-fb-text">
        <span>
          Displaying {posts.length} wall post{posts.length === 1 ? "" : "s"}
        </span>
      </h2>

      {posts.length === 0 && !error ? (
        <p className="py-8 text-center text-[12px] text-fb-gray">
          No posts yet. Be the first to write on {ownerFirstName}&apos;s wall!
        </p>
      ) : (
        <ul aria-label="Wall posts" className="[&>li:first-child]:border-t-0">
          {posts.map((post) => (
            <PostItem key={post.id} post={post} fresh={freshIds.has(post.id)} />
          ))}
        </ul>
      )}

      {hasMore && (
        <div className="border-t border-fb-line pt-3 text-center">
          <button type="button" onClick={loadOlder} disabled={loadingMore} className="fb-button-secondary">
            {loadingMore ? "Loading..." : "Older posts"}
          </button>
        </div>
      )}
    </div>
  );
}
