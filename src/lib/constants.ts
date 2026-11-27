/** Maximum characters in a wall post. */
export const MAX_MESSAGE_LENGTH = 280;

/** Maximum characters in the author's name. */
export const MAX_NAME_LENGTH = 50;

/** How many posts the feed loads at a time. */
export const PAGE_SIZE = 50;

/** Supabase Storage bucket that holds uploaded photos. */
export const PHOTO_BUCKET = "post-images";

/** Largest photo a visitor can attach (5 MB, matches the bucket limit). */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

export const DEFAULT_AUTHOR = "Anonymous";

export const POST_COLUMNS = "id, author_name, message, image_url, created_at";
