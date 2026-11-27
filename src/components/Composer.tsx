"use client";

import { useRef, useState, type DragEvent, type FormEvent, type KeyboardEvent } from "react";
import ErrorAlert from "./ErrorAlert";
import { ALLOWED_PHOTO_TYPES, MAX_MESSAGE_LENGTH, MAX_NAME_LENGTH, MAX_PHOTO_BYTES } from "@/lib/constants";
import { errorMessage } from "@/lib/format";
import { useObjectUrl, useStoredName } from "@/lib/hooks";
import { createPost } from "@/lib/posts";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { Post } from "@/lib/types";

function PhotoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
    </svg>
  );
}

function counterText(remaining: number) {
  if (remaining < 0) return `${-remaining} character${remaining === -1 ? "" : "s"} over the limit`;
  return `${remaining} character${remaining === 1 ? "" : "s"} remaining`;
}

/** Name, message (max 280), optional photo and the Share button. */
export default function Composer({ onPosted }: { onPosted: (post: Post) => void }) {
  const [name, setName] = useStoredName();
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const previewUrl = useObjectUrl(photo);

  const remaining = MAX_MESSAGE_LENGTH - message.length;
  const tooLong = remaining < 0;
  const empty = message.trim().length === 0 && !photo;
  const disabled = !isSupabaseConfigured || sharing || tooLong || empty;

  function acceptPhoto(file: File | undefined) {
    if (!file) return;
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setError("Please choose a JPG, PNG, GIF or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError("That photo is bigger than 5MB. Please pick a smaller one.");
      return;
    }
    setError(null);
    setPhoto(file);
  }

  function onDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setDragging(false);
    acceptPhoto(event.dataTransfer.files?.[0]);
  }

  async function share(event?: FormEvent) {
    event?.preventDefault();
    if (disabled) return;

    setSharing(true);
    setError(null);
    try {
      onPosted(await createPost({ authorName: name, message, photo }));
      setMessage("");
      setPhoto(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSharing(false);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void share();
    }
  }

  return (
    <form onSubmit={share} className="mb-6" aria-label="Write on the wall">
      <label htmlFor="wall-name" className="sr-only">
        Your name
      </label>
      <input
        id="wall-name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={MAX_NAME_LENGTH}
        placeholder="Your name"
        autoComplete="nickname"
        className="mb-3 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 sm:max-w-xs"
      />

      <div className="mb-4">
        <div className="rounded border-2 border-dashed border-gray-300 bg-linear-to-r from-blue-50 via-blue-50 to-transparent p-4 transition-colors focus-within:border-blue-400">
          <label htmlFor="wall-message" className="sr-only">
            Message
          </label>
          <textarea
            id="wall-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={onKeyDown}
            rows={3}
            placeholder="What's on your mind?"
            aria-describedby="wall-counter"
            className="w-full resize-none bg-transparent text-base text-gray-900 placeholder-gray-500 outline-none"
          />
        </div>
        <p
          id="wall-counter"
          aria-live="polite"
          className={`mt-2 text-sm ${tooLong ? "font-medium text-red-600" : remaining <= 20 ? "text-amber-600" : "text-gray-500"}`}
        >
          {counterText(remaining)}
        </p>
      </div>

      <div className="mb-4">
        {previewUrl ? (
          <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
            <img src={previewUrl} alt="Selected photo preview" className="mx-auto max-h-64 object-contain" />
            <button
              type="button"
              onClick={() => setPhoto(null)}
              disabled={sharing}
              aria-label="Remove photo"
              className="absolute right-2 top-2 rounded-full bg-gray-900/60 p-1.5 text-white transition hover:bg-gray-900/80 disabled:opacity-50"
            >
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            disabled={!isSupabaseConfigured || sharing}
            className={`group flex h-32 w-full flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors disabled:cursor-not-allowed disabled:opacity-60 [&>*]:pointer-events-none ${
              dragging
                ? "border-blue-400 bg-blue-50"
                : "border-gray-300 hover:border-blue-400 hover:bg-blue-50/50 focus-visible:border-blue-400 focus-visible:outline-none"
            }`}
          >
            <PhotoIcon
              className={`size-8 transition-colors ${dragging ? "text-blue-500" : "text-gray-400 group-hover:text-blue-500"}`}
            />
            <span className="mt-2 text-sm text-gray-600">
              <span className="font-semibold">Click to add photo</span> (optional)
            </span>
            <span className="mt-1 text-xs text-gray-400">JPG, PNG, GIF, WebP up to 5MB</span>
          </button>
        )}
        <input
          ref={fileInput}
          type="file"
          accept={ALLOWED_PHOTO_TYPES.join(",")}
          onChange={(e) => {
            acceptPhoto(e.target.files?.[0]);
            e.target.value = "";
          }}
          hidden
        />
      </div>

      {error && <ErrorAlert className="mb-4">{error}</ErrorAlert>}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={disabled}
          className="inline-flex h-10 items-center justify-center gap-2 rounded bg-blue-500 px-8 text-sm font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {sharing && (
            <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="4" />
              <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
          )}
          {sharing ? "Sharing..." : "Share"}
        </button>
      </div>
    </form>
  );
}
