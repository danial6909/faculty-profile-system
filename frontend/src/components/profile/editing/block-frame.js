"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useEdit } from "./edit-context";

export default function BlockFrame({ blockId, note, children }) {
  const edit = useEdit();
  const [confirming, setConfirming] = useState(false);

  if (!edit) return <div data-block-id={blockId}>{children}</div>;

  const btn = "grid size-7 place-items-center rounded-md hover:bg-neutral-100";

  return (
    <div
      data-block-id={blockId}
      className="group/block relative rounded-lg ring-1 ring-transparent transition-shadow hover:ring-neutral-200"
    >
      <div className="absolute -top-3 end-1 z-10 flex items-center gap-0.5 rounded-lg border border-neutral-200 bg-white p-0.5 text-neutral-600 opacity-0 shadow-sm transition-opacity group-focus-within/block:opacity-100 group-hover/block:opacity-100">
        <button type="button" className={btn} title="انتقال به بالا" onClick={() => edit.moveBlock(blockId, -1)}>
          <ArrowUp className="size-3.5" />
        </button>
        <button type="button" className={btn} title="انتقال به پایین" onClick={() => edit.moveBlock(blockId, 1)}>
          <ArrowDown className="size-3.5" />
        </button>
        {confirming ? (
          <button
            type="button"
            dir="rtl"
            autoFocus
            className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-semibold text-white"
            onClick={() => edit.deleteBlock(blockId)}
            onBlur={() => setConfirming(false)}
          >
            حذف شود؟
          </button>
        ) : (
          <button type="button" className={`${btn} text-red-600`} title="حذف بلوک" onClick={() => setConfirming(true)}>
            <Trash2 className="size-3.5" />
          </button>
        )}
      </div>

      {children}
      {note && (
        <p dir="rtl" className="mt-2 text-[11px] text-neutral-400">
          {note}
        </p>
      )}
    </div>
  );
}