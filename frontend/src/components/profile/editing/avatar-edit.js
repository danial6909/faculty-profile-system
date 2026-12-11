"use client";

import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { useEdit } from "./edit-context";
import { uploadAvatar } from "@/lib/api/media-client";

// خارج از پنل فقط children را نشان می‌دهد؛ در پنل روی آواتار «تغییر/حذف تصویر» می‌آید
export default function AvatarEdit({ children, hasImage }) {
  const edit = useEdit();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!edit) return children;

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // اجازه‌ی انتخاب دوباره‌ی همان فایل
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      edit.setAvatar(await uploadAvatar(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {children}
      <div
        dir="rtl"
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/55 text-white opacity-0 transition-opacity focus-within:opacity-100 hover:opacity-100"
      >
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold text-neutral-900 hover:bg-white disabled:opacity-60"
        >
          <Camera className="size-3.5" aria-hidden="true" />
          {busy ? "در حال بارگذاری..." : hasImage ? "تغییر تصویر" : "افزودن تصویر"}
        </button>
        {hasImage && (
          <button
            type="button"
            onClick={() => edit.removeAvatar()}
            className="inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-[11px] hover:bg-black/60"
          >
            <Trash2 className="size-3" aria-hidden="true" />
            حذف تصویر
          </button>
        )}
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="hidden" />
      </div>
      {error && (
        <p role="alert" dir="rtl" className="absolute inset-x-3 bottom-3 rounded-lg bg-red-600 px-2 py-1 text-center text-[11px] text-white">
          {error}
        </p>
      )}
    </>
  );
}