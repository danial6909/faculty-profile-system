"use client";

import { useMemo, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import ProfileRenderer from "@/components/profile/profile-renderer";
import { resolveProfile } from "@/lib/profile/resolve";

function Seg({ label, value, onChange, options }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-neutral-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
            value === o.value ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-800"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// نمایش فقط‌خواندنی: همان ProfileRenderer سایت عمومی (بدون EditProvider)
export default function ReviewPreview({ document, baseDocument, baseVersionNo, context, messages }) {
  const [locale, setLocale] = useState("fa");
  const [which, setWhich] = useState("new");

  const doc = which === "base" && baseDocument ? baseDocument : document;
  const { profile } = useMemo(() => resolveProfile(doc, locale, context), [doc, locale, context]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        {baseDocument && (
          <Seg
            label="نسخه"
            value={which}
            onChange={setWhich}
            options={[
              { value: "new", label: "نسخه‌ی جدید" },
              { value: "base", label: `منتشرشده‌ی فعلی${baseVersionNo ? ` (${new Intl.NumberFormat("fa-IR").format(baseVersionNo)})` : ""}` },
            ]}
          />
        )}
        <Seg
          label="زبان"
          value={locale}
          onChange={setLocale}
          options={[
            { value: "fa", label: "فارسی" },
            { value: "en", label: "English" },
          ]}
        />
        <p className="text-[11px] text-neutral-500">دقیقاً همان چیزی که بازدیدکننده می‌بیند؛ بخش‌های ترجمه‌نشده در آن زبان نیستند.</p>
      </div>

      <div
        dir={locale === "fa" ? "rtl" : "ltr"}
        lang={locale}
        data-profile-root=""
        style={{ "--tabs-top": "1rem" }}
        className="overflow-clip rounded-3xl border border-neutral-200 bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_50px_-30px_rgba(15,23,42,0.25)]"
        onClickCapture={(e) => {
          if (e.target.closest("a")) e.preventDefault(); // از پنل بیرون نرو
        }}
      >
        <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Asia/Tehran">
          <ProfileRenderer profile={profile} />
        </NextIntlClientProvider>
      </div>
    </div>
  );
}