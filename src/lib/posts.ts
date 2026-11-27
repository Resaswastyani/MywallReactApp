import {
  DEFAULT_AUTHOR,
  MAX_NAME_LENGTH,
  PAGE_SIZE,
  PHOTO_BUCKET,
  PHOTO_EXTENSIONS,
  POST_COLUMNS,
} from "./constants";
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
  return { posts: data, error: null };
}

/** Uploads a photo to Storage and returns its public URL. Browser only. */
async function uploadPhoto(file: File): Promise<string> {
  const storage = getSupabase().storage.from(PHOTO_BUCKET);
  const extension = PHOTO_EXTENSIONS[file.type] ?? "jpg";
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;

  const { error } = await storage.upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);

  return storage.getPublicUrl(path).data.publicUrl;
}

/** Saves a new wall post (uploading the photo first, if any). Browser only. */
export async function createPost(input: { authorName: string; message: string; photo: File | null }): Promise<Post> {
  const imageUrl = input.photo ? await uploadPhoto(input.photo) : null;

  const { data, error } = await getSupabase()
    .from("posts")
    .insert({
      author_name: input.authorName.trim().slice(0, MAX_NAME_LENGTH) || DEFAULT_AUTHOR,
      message: input.message.trim(),
      image_url: imageUrl,
    })
    .select(POST_COLUMNS)
    .single();

  if (error) throw error;
  return data;
}

/** Sort comparator: newest first. Compares real times, not strings, since
 *  realtime payloads and REST responses may format timestamps differently. */
export function newestFirst(a: Post, b: Post) {
  return Date.parse(b.created_at) - Date.parse(a.created_at) || b.id.localeCompare(a.id);
}

/** Merge posts into a list without duplicates, keeping newest first. */
export function mergePosts(current: Post[], incoming: Post[]) {
  const byId = new Map(current.map((p) => [p.id, p]));
  for (const post of incoming) byId.set(post.id, post);
  return Array.from(byId.values()).sort(newestFirst);
}
