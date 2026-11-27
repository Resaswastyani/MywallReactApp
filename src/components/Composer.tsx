"use client";

import { useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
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

export default function Composer({
  ownerFirstName,
  onPosted,
}: {
  ownerFirstName: string;
  onPosted: (post: Post) => void;
}) {
  const [name, setName] = useStoredName();
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const previewUrl = useObjectUrl(photo);

  const remaining = MAX_MESSAGE_LENGTH - message.length;
  const tooLong = remaining < 0;
  const empty = message.trim().length === 0 && !photo;
  const disabled = !isSupabaseConfigured || sharing || tooLong || empty;

  function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setError("Please choose a JPG, PNG, GIF or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError("That photo is bigger than 5 MB. Please pick a smaller one.");
      return;
    }
    setError(null);
    setPhoto(file);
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
    <form onSubmit={share} className="border border-fb-border bg-fb-blue-pale p-2.5" aria-label="Write on the wall">
      <label className="flex items-center gap-2 text-[11px] text-fb-gray">
        <span className="shrink-0 font-bold">Name</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={MAX_NAME_LENGTH}
          placeholder={DEFAULT_AUTHOR}
          autoComplete="nickname"
          className="fb-input w-full max-w-[220px] px-1.5 py-1 text-[12px]"
        />
      </label>

      <label htmlFor="wall-message" className="sr-only">
        Message
      </label>
      <textarea
        id="wall-message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={onKeyDown}
        rows={3}
        placeholder={`Write something on ${ownerFirstName}'s wall...`}
        aria-describedby="wall-counter"
        className="fb-input mt-2 block w-full resize-y px-2 py-1.5 text-[13px] leading-snug"
      />

      {previewUrl && (
        <div className="mt-2 flex items-start gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Selected photo preview" className="max-h-28 max-w-[180px] border border-fb-border bg-white object-contain p-0.5" />
          <button type="button" onClick={() => setPhoto(null)} className="text-[11px] text-fb-blue hover:underline">
            Remove photo
          </button>
        </div>
      )}

      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={!isSupabaseConfigured || sharing}
          className="flex items-center gap-1 text-[11px] text-fb-blue hover:underline disabled:opacity-50"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 7h3l2-2h6l2 2h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          {photo ? "Change photo" : "Add photo"}
        </button>
        <input ref={fileInput} type="file" accept={ALLOWED_PHOTO_TYPES.join(",")} onChange={pickPhoto} hidden />

        <div className="flex items-center gap-2.5">
          <span
            id="wall-counter"
            aria-live="polite"
            className={`text-[11px] tabular-nums ${tooLong ? "font-bold text-red-700" : remaining <= 20 ? "text-[#b8860b]" : "text-fb-gray"}`}
          >
            {remaining}
          </span>
          <button type="submit" disabled={disabled} className="fb-button">
            {sharing ? "Sharing..." : "Share"}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 border border-[#dd3c10] bg-[#ffebe8] px-2 py-1.5 text-[11px] text-fb-text">
          {error}
        </p>
      )}
    </form>
  );
}
