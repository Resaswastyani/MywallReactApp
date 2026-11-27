/** Maximum characters in a wall post (also enforced by the database). */
export const MAX_MESSAGE_LENGTH = 280;

/** Maximum characters in the author's name (also enforced by the database). */
export const MAX_NAME_LENGTH = 50;

export const DEFAULT_AUTHOR = "Anonymous";

/** How many posts the feed loads at a time. */
export const PAGE_SIZE = 50;

export const POST_COLUMNS = "id, author_name, message, image_url, created_at";

/** Supabase Storage bucket that holds uploaded photos. */
export const PHOTO_BUCKET = "post-images";

/** Largest photo a visitor can attach (5 MB, matches the bucket limit). */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** Photo types a visitor can attach, mapped to the file extension used in storage. */
export const PHOTO_EXTENSIONS: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
};

export const ALLOWED_PHOTO_TYPES = Object.keys(PHOTO_EXTENSIONS);
