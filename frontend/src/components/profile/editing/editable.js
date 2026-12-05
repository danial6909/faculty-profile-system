"use client";

import { useLayoutEffect, useRef } from "react";
import { useEdit } from "./edit-context";

/**
 * متن قابل‌ویرایش در جای خودش.
 * - بدون EditProvider (سایت عمومی): فقط متن ساده.
 * - با EditProvider (پنل): contentEditable؛ با هر حرف setText(target, متن) صدا زده می‌شود.
 */
export default function Editable({ value, target, as: Tag = "span", className = "", placeholder, multiline = false }) {
  const edit = useEdit();
  const ref = useRef(null);

  // متن DOM را با مقدار همگام می‌کنیم، ولی وقتی کاربر در حال تایپ است (فوکوس) دست نمی‌زنیم
  // تا مکان‌نما نپرد. (متن را دستی می‌گذاریم و React فرزند نمی‌سازد تا با ویرایش مرورگر تداخل نکند.)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || document.activeElement === el) return;
    if (el.textContent !== (value ?? "")) el.textContent = value ?? "";
  }, [value, edit]);

  if (!edit) {
    return (
      <Tag key="view" className={`${multiline ? "whitespace-pre-line " : ""}${className}`}>
        {value}
      </Tag>
    );
  }

  const hint = placeholder ?? (edit.locale === "en" ? "Write here…" : "اینجا بنویسید…");

  return (
    <Tag
      key="edit"
      ref={ref}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-multiline={multiline}
      aria-label={hint}
      data-placeholder={hint}
      className={`editable ${className}`}
      onInput={(e) => {
        const el = e.currentTarget;
        let next = el.innerText.replace(/\r/g, "");
        if (!multiline) next = next.replace(/\n/g, " ");
        if (next.trim() === "") {
          el.textContent = ""; // تا placeholder (با :empty) دوباره دیده شود
          next = "";
        }
        edit.setText(target, next);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !multiline) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onBlur={(e) => {
        // بعد از تایپ، متن را با مقدار نرمال‌شده یکی می‌کنیم
        if (e.currentTarget.textContent !== (value ?? "")) e.currentTarget.textContent = value ?? "";
      }}
    />
  );
}