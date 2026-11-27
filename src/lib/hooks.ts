"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";

/* ----------------------------------------------------------------------------
 * useNow: the current time, ticking every 30 seconds. Returns null during
 * server rendering and hydration so relative timestamps never mismatch.
 * ------------------------------------------------------------------------- */
let now = Date.now();
const clockListeners = new Set<() => void>();
let clockTimer: ReturnType<typeof setInterval> | null = null;

function subscribeClock(listener: () => void) {
  now = Date.now();
  clockListeners.add(listener);
  clockTimer ??= setInterval(() => {
    now = Date.now();
    clockListeners.forEach((l) => l());
  }, 30_000);
  return () => {
    clockListeners.delete(listener);
    if (clockListeners.size === 0 && clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  };
}

export function useNow(): number | null {
  return useSyncExternalStore(
    subscribeClock,
    () => now,
    () => null,
  );
}

/* ----------------------------------------------------------------------------
 * useStoredName: the visitor's display name, remembered in localStorage.
 * ------------------------------------------------------------------------- */
const NAME_KEY = "wall:author-name";
const NAME_EVENT = "wall:author-name-change";
let memoryName = "";

function subscribeName(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(NAME_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(NAME_EVENT, listener);
  };
}

function readName() {
  try {
    return window.localStorage.getItem(NAME_KEY) ?? memoryName;
  } catch {
    return memoryName;
  }
}

export function useStoredName(): [string, (value: string) => void] {
  const name = useSyncExternalStore(subscribeName, readName, () => "");
  const setName = useCallback((value: string) => {
    memoryName = value;
    try {
      window.localStorage.setItem(NAME_KEY, value);
    } catch {
      // private mode or storage disabled: keep it in memory for this visit
    }
    window.dispatchEvent(new Event(NAME_EVENT));
  }, []);
  return [name, setName];
}

/* ----------------------------------------------------------------------------
 * useObjectUrl: a temporary preview URL for a File, revoked when it changes.
 * ------------------------------------------------------------------------- */
export function useObjectUrl(file: File | null) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  return url;
}
