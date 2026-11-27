"use client";

import { useCallback, useEffect, useState } from "react";
import Composer from "./Composer";
import PostItem from "./PostItem";
import { PAGE_SIZE } from "@/lib/constants";
import { setLiveStatus } from "@/lib/liveStatus";
import { fetchPosts, mergePosts } from "@/lib/posts";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Post } from "@/lib/types";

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
    setLiveStatus("connecting");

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
          setLiveStatus("live");
          // Catch up on anything posted while the socket was connecting or offline.
          fetchPosts().then(({ posts: latest, error: fetchError }) => {
            if (!active || fetchError) return;
            setError(null);
            receive(latest);
          });
        } else if (state === "CHANNEL_ERROR" || state === "TIMED_OUT" || state === "CLOSED") {
          setLiveStatus("offline");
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
      {!isSupabaseConfigured && (
        <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <p className="text-sm font-medium text-yellow-800">Supabase is not configured yet.</p>
          <p className="mt-1 text-xs text-yellow-700">
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
            <code>.env.local</code> (see README) to start saving posts.
          </p>
        </div>
      )}

      <Composer onPosted={(post) => receive([post], true)} />

      {error && (
        <p role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Could not load the wall: {error}
        </p>
      )}

      {posts.length === 0 && !error ? (
        <div className="rounded-lg border border-dashed border-gray-200 py-12 text-center">
          <p className="font-medium text-gray-700">No posts yet</p>
          <p className="mt-1 text-sm text-gray-500">Be the first to write on {ownerFirstName}&apos;s wall.</p>
        </div>
      ) : (
        <ul aria-label="Wall posts" className="space-y-4">
          {posts.map((post) => (
            <PostItem key={post.id} post={post} fresh={freshIds.has(post.id)} />
          ))}
        </ul>
      )}

      {hasMore && (
        <div className="pt-6 text-center">
          <button
            type="button"
            onClick={loadOlder}
            disabled={loadingMore}
            className="h-9 rounded border border-gray-300 bg-white px-5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            {loadingMore ? "Loading..." : "Load older posts"}
          </button>
        </div>
      )}
    </div>
  );
}
