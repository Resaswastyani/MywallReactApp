import { PAGE_SIZE, POST_COLUMNS } from "./constants";
import { getSupabase, isSupabaseConfigured } from "./supabase";
import type { Post } from "./types";

export type PostsResult = { posts: Post[]; error: string | null };

/** Newest posts first. `before` (an ISO timestamp) loads the next older page. */
export async function fetchPosts(before?: string): Promise<PostsResult> {
  if (!isSupabaseConfigured) return { posts: [], error: null };

  let query = getSupabase()
    .from("posts")
    .select(POST_COLUMNS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(PAGE_SIZE);

  if (before) query = query.lt("created_at", before);

  const { data, error } = await query;
  if (error) return { posts: [], error: error.message };
  return { posts: (data ?? []) as Post[], error: null };
}

/** Sort comparator: newest first. */
export function newestFirst(a: Post, b: Post) {
  return b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id);
}

/** Merge posts into a list without duplicates, keeping newest first. */
export function mergePosts(current: Post[], incoming: Post[]) {
  const byId = new Map(current.map((p) => [p.id, p]));
  for (const post of incoming) byId.set(post.id, post);
  return Array.from(byId.values()).sort(newestFirst);
}
