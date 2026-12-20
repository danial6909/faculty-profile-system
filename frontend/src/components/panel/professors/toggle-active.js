"use client";

import { useState, useTransition } from "react";
import { toggleProfessor } from "@/app/(site)/panel/(app)/professors/actions";

export default function ToggleActive({ slug, name, active }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(null);

  function handleClick() {
    // غیرفعال‌کردن پیامد دارد (از سایت عمومی پنهان می‌شود)؛ فعال‌کردن بی‌خطر است
    if (active && !window.confirm(`«${name}» غیرفعال شود؟ صفحه‌ی عمومی او پنهان می‌شود.`)) return;
    setError(null);
    startTransition(async () => {
      const res = await toggleProfessor(slug, !active);
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <span className="flex flex-col items-end">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className={`text-xs font-semibold disabled:opacity-50 ${active ? "text-red-600 hover:underline" : "text-secondary-700 hover:underline"}`}
      >
        {pending ? "..." : active ? "غیرفعال‌کردن" : "فعال‌کردن"}
      </button>
      {error && <span className="text-[11px] text-red-600">{error}</span>}
    </span>
  );
}