"use client";

import { fullDate, shortTimeAgo, stableDate } from "@/lib/format";
import { useNow } from "@/lib/hooks";
import type { Post } from "@/lib/types";

function TimeAgo({ iso }: { iso: string }) {
  const now = useNow();
  return (
    <time dateTime={iso} title={now === null ? undefined : fullDate(iso)} className="shrink-0 text-sm text-gray-500">
      {now === null ? stableDate(iso) : shortTimeAgo(iso, now)}
    </time>
  );
}

export default function PostItem({ post, fresh }: { post: Post; fresh?: boolean }) {
  return (
    <li className={`-mx-2 rounded-md border-b border-gray-200 px-2 pb-4 last:border-b-0 ${fresh ? "post-fresh" : ""}`}>
      <article>
        <div className="mb-2 flex items-start justify-between gap-3 pt-1">
          <h3 className="min-w-0 break-words text-lg font-bold text-gray-900">{post.author_name}</h3>
          <TimeAgo iso={post.created_at} />
        </div>
        {post.message && (
          <p className="whitespace-pre-wrap break-words leading-relaxed text-gray-800">{post.message}</p>
        )}
        {post.image_url && (
          <a href={post.image_url} target="_blank" rel="noopener noreferrer" className="mt-3 block w-fit">
            {/* User uploads come from Supabase Storage with unknown sizes, so a plain img is simpler here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.image_url}
              alt={`Photo shared by ${post.author_name}`}
              loading="lazy"
              className="max-h-96 max-w-full rounded-lg border border-gray-200 object-contain"
            />
          </a>
        )}
      </article>
    </li>
  );
}
