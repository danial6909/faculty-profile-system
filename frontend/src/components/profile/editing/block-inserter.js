"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useEdit } from "./edit-context";
import { ADDABLE_BLOCKS } from "@/lib/profile/doc-ops";

const SOON = ["سوابق تحصیلی", "سوابق اجرایی", "دروس", "تصویر", "گالری", "ویدیو"];

// scope = { menu: key } یا { sidebar: true }
export default function BlockInserter({ scope }) {
  const edit = useEdit();
  const [open, setOpen] = useState(false);
  if (!edit) return null;

  return (
    <div dir="rtl" className="mt-4 border-t border-dashed border-neutral-200 pt-3">
      {open ? (
        <div className="rounded-xl bg-neutral-50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold text-neutral-700">چه بلوکی اضافه شود؟</p>
            <button type="button" onClick={() => setOpen(false)} className="text-[11px] text-neutral-500 hover:text-neutral-800">
              بستن
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {ADDABLE_BLOCKS.map(({ type, label }) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  edit.addBlock(scope, type);
                  setOpen(false);
                }}
                className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 ring-1 ring-neutral-200 hover:text-brand hover:ring-brand"
              >
                {label}
              </button>
            ))}
            {SOON.map((label) => (
              <span key={label} className="cursor-not-allowed rounded-full px-3 py-1.5 text-xs text-neutral-400 ring-1 ring-neutral-200">
                {label} · به‌زودی
              </span>
            ))}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-neutral-300 py-2.5 text-xs font-medium text-neutral-500 transition-colors hover:border-brand hover:text-brand"
        >
          <Plus className="size-3.5" />
          افزودن بلوک
        </button>
      )}
    </div>
  );
}