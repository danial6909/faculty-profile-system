"use client";

import { useId } from "react";
import Input from "../ui/input";
import Textarea from "../ui/textarea";

const LOCALES = [
  { code: "fa", label: "فارسی", dir: "rtl" },
  { code: "en", label: "English", dir: "ltr" },
];

/**
 * @param {object} props
 * @param {string} props.label
 * @param {{fa: string, en: string}} props.value
 * @param {(next: {fa: string, en: string}) => void} props.onChange
 * @param {boolean} [props.multiline]
 * @param {string[]} [props.requiredLocales]   زبان‌های الزامی (از سیاست زبان می‌آید)
 * @param {{fa?: string, en?: string}} [props.error]
 */
export default function LocalizedField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 4,
  requiredLocales = ["fa"],
  hint,
  error = {},
}) {
  const baseId = useId();
  const Control = multiline ? Textarea : Input;

  // هشدار «ترجمه‌ی انگلیسی ندارد»: فقط وقتی فارسی پر است، انگلیسی خالی و انگلیسی الزامی نیست
  const showOmitHint = !requiredLocales.includes("en") && value.fa.trim() && !value.en.trim();

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-xs font-medium text-neutral-700">{label}</legend>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {LOCALES.map(({ code, label: langLabel, dir }) => {
          const id = `${baseId}-${code}`;
          const isRequired = requiredLocales.includes(code);
          const err = error[code];
          return (
            <div key={code} className="flex flex-col gap-1">
              <label htmlFor={id} className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                <span className="rounded bg-neutral-100 px-1.5 py-0.5 font-semibold text-neutral-600">
                  {code.toUpperCase()}
                </span>
                {langLabel}
                {isRequired && <span className="text-red-500">*</span>}
              </label>
              <Control
                id={id}
                dir={dir}
                lang={code}
                rows={multiline ? rows : undefined}
                value={value[code]}
                onChange={(e) => onChange({ ...value, [code]: e.target.value })}
                aria-invalid={err ? true : undefined}
                aria-describedby={err ? `${id}-error` : undefined}
              />
              {err && (
                <p id={`${id}-error`} role="alert" className="text-[11px] text-red-600">
                  {err}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {hint && <p className="text-[11px] text-neutral-500">{hint}</p>}
      {showOmitHint && (
        <p className="text-[11px] text-amber-700">
          نسخه‌ی انگلیسی خالی است؛ این بخش در صفحه‌ی انگلیسی نمایش داده نمی‌شود.
        </p>
      )}
    </fieldset>
  );
}