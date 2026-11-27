const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function clock(date: Date) {
  return date
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(" ", "")
    .toLowerCase();
}

/** "just now", "5 minutes ago", "Yesterday at 3:12pm", "July 3 at 9:36am"... */
export function timeAgo(iso: string, now: number) {
  const date = new Date(iso);
  const diff = now - date.getTime();

  if (diff < 45_000) return "just now";
  if (diff < HOUR) {
    const m = Math.max(1, Math.round(diff / MINUTE));
    return `${m} minute${m === 1 ? "" : "s"} ago`;
  }
  if (diff < 12 * HOUR) {
    const h = Math.round(diff / HOUR);
    return `${h} hour${h === 1 ? "" : "s"} ago`;
  }

  const today = new Date(now);
  const yesterday = new Date(now - DAY);
  if (date.toDateString() === today.toDateString()) return `Today at ${clock(date)}`;
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday at ${clock(date)}`;
  if (diff < 7 * DAY) {
    return `${date.toLocaleDateString("en-US", { weekday: "long" })} at ${clock(date)}`;
  }

  const sameYear = date.getFullYear() === today.getFullYear();
  const day = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
  return `${day} at ${clock(date)}`;
}

/** Same output on the server and in the browser (fixed locale and time zone). */
export function stableDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function fullDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
  });
}

/** Turns any thrown value (Error, PostgrestError, StorageError...) into text. */
export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again.") {
  if (err && typeof err === "object" && "message" in err && typeof err.message === "string") {
    return err.message;
  }
  return fallback;
}
