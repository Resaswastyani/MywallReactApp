"use client";

import { useRef, useState, type DragEvent, type FormEvent, type KeyboardEvent } from "react";
import {
  ALLOWED_PHOTO_TYPES,
  DEFAULT_AUTHOR,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PHOTO_BYTES,
  PHOTO_BUCKET,
  POST_COLUMNS,
} from "@/lib/constants";
import { errorMessage } from "@/lib/format";
import { useObjectUrl, useStoredName } from "@/lib/hooks";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Post } from "@/lib/types";

async function uploadPhoto(file: File) {
  const supabase = getSupabase();
  const fromName = file.name.split(".").pop() ?? "";
  const ext = (fromName || file.type.split("/")[1] || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);

  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}

function PhotoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
    </svg>
  );
}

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
      const image_url = photo ? await uploadPhoto(photo) : null;
      const { data, error: insertError } = await getSupabase()
        .from("posts")
        .insert({
          author_name: name.trim().slice(0, MAX_NAME_LENGTH) || DEFAULT_AUTHOR,
          message: message.trim(),
          image_url,
        })
        .select(POST_COLUMNS)
        .single();
      if (insertError) throw insertError;

      onPosted(data as Post);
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
          {tooLong
            ? `${-remaining} character${remaining === -1 ? "" : "s"} over the limit`
            : `${remaining} character${remaining === 1 ? "" : "s"} remaining`}
        </p>
      </div>

      <div className="mb-4">
        {previewUrl ? (
          <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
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
            className={`flex h-32 w-full flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              dragging ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:bg-gray-50"
            }`}
          >
            <PhotoIcon className="size-8 text-gray-400" />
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

      {error && (
        <p role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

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
