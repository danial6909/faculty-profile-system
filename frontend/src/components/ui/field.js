"use client";

import { useId } from "react";

export default function Field({ label, hint, error, required = false, children }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  // propsی که باید روی خود ورودی گذاشته شود
  const controlProps = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined,
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-neutral-700">
        {label}
        {required && <span className="ms-0.5 text-red-500">*</span>}
      </label>
      {children(controlProps)}
      {hint && !error && (
        <p id={hintId} className="text-[11px] text-neutral-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-[11px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}