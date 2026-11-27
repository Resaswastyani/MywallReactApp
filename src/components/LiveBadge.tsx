"use client";

import { useLiveStatus } from "@/lib/liveStatus";
import { isSupabaseConfigured } from "@/lib/supabase";

const STYLES = {
  live: { label: "Live", badge: "bg-green-100 text-green-800", dot: "bg-green-500" },
  connecting: { label: "Connecting...", badge: "bg-yellow-100 text-yellow-800", dot: "bg-yellow-500" },
  offline: { label: "Offline", badge: "bg-gray-100 text-gray-700", dot: "bg-gray-400" },
  disabled: { label: "Not configured", badge: "bg-yellow-100 text-yellow-800", dot: "bg-yellow-500" },
} as const;

/** Header badge showing whether new posts arrive in real time. */
export default function LiveBadge() {
  const status = useLiveStatus();
  const style = STYLES[isSupabaseConfigured ? status : "disabled"];

  return (
    <span
      role="status"
      title="New posts appear without refreshing the page"
      className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium ${style.badge}`}
    >
      <span className={`size-1.5 rounded-full ${style.dot} ${status === "live" ? "animate-pulse" : ""}`} aria-hidden="true" />
      {style.label}
    </span>
  );
}
