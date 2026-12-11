"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useEdit } from "./edit-context";

export function ItemToolbar({ blockId, index, count }) {
  const edit = useEdit();
  const [confirming, setConfirming] = useState(false);
  if (!edit) return null;

  const btn =
    "grid size-7 place-items-center rounded-md hover:bg-neutral-100 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div dir="rtl" className="flex shrink-0 items-center gap-0.5 text-neutral-500">
      <button type="button" className={btn} title="انتقال به بالا" disabled={index === 0} onClick={() => edit.moveItem(blockId, index, -1)}>
        <ArrowUp className="size-3.5" />
      </button>
      <button type="button" className={btn} title="انتقال به پایین" disabled={index === count - 1} onClick={() => edit.moveItem(blockId, index, 1)}>
        <ArrowDown className="size-3.5" />
      </button>
      {confirming ? (
        <button
          type="button"
          autoFocus
          className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-semibold text-white"
          onClick={() => edit.deleteItem(blockId, index)}
          onBlur={() => setConfirming(false)}
        >
          حذف شود؟
        </button>
      ) : (
        <button type="button" className={`${btn} text-red-600`} title="حذف این مورد" onClick={() => setConfirming(true)}>
          <Trash2 className="size-3.5" />
        </button>
      )}
    </div>
  );
}

// ارقام فارسی/عربی هم پذیرفته می‌شوند؛ حداکثر ۴ رقم؛ خالی = null
function parseYear(raw) {
  const digits = raw
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/\D/g, "")
    .slice(0, 4);
  return digits === "" ? null : Number(digits);
}

export function YearFields({ blockId, index, startYear, endYear }) {
  const edit = useEdit();
  if (!edit) return null;

  const field = (key, value, label) => (
    <label className="flex items-center gap-1.5 text-[11px] text-neutral-500">
      {label}
      <input
        inputMode="numeric"
        dir="ltr"
        value={value ?? ""}
        onChange={(e) => edit.setValue({ block: blockId, path: ["items", index, key] }, parseYear(e.target.value))}
        className="w-20 rounded-lg border border-neutral-300 bg-white px-2 py-1 text-center text-xs text-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      />
    </label>
  );

  return (
    <div dir="rtl" className="mt-3 flex flex-wrap items-center gap-4">
      {field("startYear", startYear, "سال شروع")}
      {field("endYear", endYear, "سال پایان (خالی = تا اکنون)")}
    </div>
  );
}

export function AddItemButton({ blockId, label }) {
  const edit = useEdit();
  if (!edit) return null;
  return (
    <button
      type="button"
      dir="rtl"
      onClick={() => edit.addItem(blockId)}
      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-dashed border-neutral-300 px-4 py-2 text-xs font-medium text-neutral-500 transition-colors hover:border-brand hover:text-brand"
    >
      <Plus className="size-3.5" />
      {label}
    </button>
  );
}