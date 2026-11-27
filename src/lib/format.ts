const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Compact feed time: "now", "5m", "2h", "3d", then "Nov 2" or "Nov 2, 2025". */
export function shortTimeAgo(iso: string, now: number) {
  const date = new Date(iso);
  const diff = now - date.getTime();

  if (diff < 45_000) return "now";
  if (diff < HOUR) return `${Math.max(1, Math.round(diff / MINUTE))}m`;
  if (diff < DAY) return `${Math.round(diff / HOUR)}h`;
  if (diff < 7 * DAY) return `${Math.round(diff / DAY)}d`;

  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

/** Same output on the server and in the browser (fixed locale and time zone). */
export function stableDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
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
