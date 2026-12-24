"use client";

import { useState, useTransition } from "react";
import Card from "@/components/ui/card";
import { changeAccess } from "@/app/(site)/panel/(app)/professors/[slug]/access/actions";

export default function AccessView({ data }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(null);

  function toggle(item) {
    setError(null);
    startTransition(async () => {
      const res = await changeAccess({ slug: data.slug, code: item.code, enabled: !item.enabled });
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <Card title="بخش‌های قابل کنترل" description="تغییر اینجا فقط برای همین استاد است و روی نقش «استاد» برای بقیه اثری ندارد.">
      {error && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{error}</p>}
      <ul className="flex flex-col divide-y divide-neutral-100">
        {data.items.map((item) => (
          <li key={item.code} className="flex items-center gap-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-neutral-900">
                {item.label}
                {item.isException && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                    استثنا ({item.enabled ? "اعطا" : "سلب"} شده)
                  </span>
                )}
              </p>
              {item.hint && <p className="mt-1 text-xs text-neutral-500">{item.hint}</p>}
              <p className="mt-1 text-[11px] text-neutral-400">طبق نقش: {item.byRole ? "فعال" : "غیرفعال"}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={item.enabled}
              aria-label={item.label}
              disabled={pending}
              onClick={() => toggle(item)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${
                item.enabled ? "bg-secondary-600" : "bg-neutral-300"
              }`}
            >
              <span
                className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${
                  item.enabled ? "end-0.5" : "start-0.5"
                }`}
              />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}