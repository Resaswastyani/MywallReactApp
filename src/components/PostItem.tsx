"use client";

import Avatar from "./Avatar";
import { fullDate, stableDate, timeAgo } from "@/lib/format";
import { useNow } from "@/lib/hooks";
import type { Post } from "@/lib/types";

function TimeAgo({ iso }: { iso: string }) {
  const now = useNow();
  return (
    <time dateTime={iso} title={now === null ? undefined : fullDate(iso)}>
      {now === null ? stableDate(iso) : timeAgo(iso, now)}
    </time>
  );
}

export default function PostItem({ post, fresh }: { post: Post; fresh?: boolean }) {
  return (
    <li className={`flex gap-2.5 border-t border-fb-line py-3 ${fresh ? "wall-post-fresh" : ""}`}>
      <Avatar name={post.author_name} />
      <article className="min-w-0 flex-1">
        <h3 className="text-[12px] font-bold leading-tight text-fb-blue">{post.author_name}</h3>
        {post.message && (
          <p className="mt-0.5 whitespace-pre-wrap break-words text-[13px] leading-snug text-fb-text">
            {post.message}
          </p>
        )}
        {post.image_url && (
          <a href={post.image_url} target="_blank" rel="noopener noreferrer" className="mt-2 block w-fit">
            {/* User uploads come from Supabase Storage with unknown sizes, so a plain img is simpler here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.image_url}
              alt={`Photo shared by ${post.author_name}`}
              loading="lazy"
              className="max-h-[360px] max-w-full border border-fb-border object-contain p-0.5"
            />
          </a>
        )}
        <p className="mt-1 text-[11px] text-fb-gray">
          <TimeAgo iso={post.created_at} />
        </p>
      </article>
    </li>
  );
}
