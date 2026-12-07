"use client";

import { useId, useState } from "react";
import Input from "../ui/input";

const LOCALES = [
  { code: "fa", label: "فارسی", dir: "rtl", placeholder: "مثلاً: یادگیری عمیق، بینایی ماشین" },
  { code: "en", label: "English", dir: "ltr", placeholder: "e.g. Deep Learning, Computer Vision" },
];

// "الف، ب, ج" → ["الف", "ب", "ج"] (هم کاما‌ی فارسی، هم لاتین)
const parse = (value) =>
  value
    .split(/[,،]/)
    .map((s) => s.trim())
    .filter(Boolean);

export default function LocalizedTags({ label, value, onChange, hint }) {
  const baseId = useId();
  // متن خام محلی است تا موقع تایپ، ویرگول و فاصله‌ی انتهایی پاک نشود؛ فقط لیست تمیز به والد می‌رود
  const [raw, setRaw] = useState({ fa: value.fa.join("، "), en: value.en.join(", ") });

  function handleChange(code, text) {
    setRaw((r) => ({ ...r, [code]: text }));
    onChange({ ...value, [code]: parse(text) });
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-xs font-medium text-neutral-700">{label}</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {LOCALES.map(({ code, label: langLabel, dir, placeholder }) => (
          <div key={code} className="flex flex-col gap-1">
            <label htmlFor={`${baseId}-${code}`} className="flex items-center gap-1.5 text-[11px] text-neutral-500">
              <span className="rounded bg-neutral-100 px-1.5 py-0.5 font-semibold text-neutral-600">
                {code.toUpperCase()}
              </span>
              {langLabel}
            </label>
            <Input
              id={`${baseId}-${code}`}
              dir={dir}
              lang={code}
              placeholder={placeholder}
              value={raw[code]}
              onChange={(e) => handleChange(code, e.target.value)}
            />
          </div>
        ))}
      </div>
      {hint && <p className="text-[11px] text-neutral-500">{hint}</p>}
    </fieldset>
  );
}