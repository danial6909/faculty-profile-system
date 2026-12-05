"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { NextIntlClientProvider } from "next-intl";
import { Palette } from "lucide-react";
import Button from "@/components/ui/button";
import ProfileRenderer from "@/components/profile/profile-renderer";
import { EditProvider } from "@/components/profile/editing/edit-context";
import { resolveProfile } from "@/lib/profile/resolve";
import * as ops from "@/lib/profile/doc-ops";
import { saveProfileDraft } from "@/app/(site)/panel/(app)/profile/actions";

// پالت محدود (در بک‌اند واقعی از GET /panel/theme/options می‌آید)
const PALETTE = ["#0F2B48", "#0D9488", "#D97706", "#7A3B3B", "#5A4A8A"];

function Segmented({ label, value, onChange, options }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-neutral-500">{label}</span>
      <div className="flex rounded-full border border-neutral-200 bg-white p-1" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
              value === o.value ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function TranslationChip({ label, count }) {
  const ok = count === 0;
  return (
    <span
      className={`rounded-full px-3 py-1 text-[11px] font-medium ${
        ok ? "bg-secondary-50 text-secondary-700" : "bg-amber-50 text-amber-800"
      }`}
    >
      {label}: {ok ? "کامل" : `${count} مورد ترجمه‌نشده`}
    </span>
  );
}

export default function ProfileEditor({ initial, context, messages }) {
  const [doc, setDoc] = useState(initial.document);
  const [saved, setSaved] = useState({ doc: initial.document, revision: initial.revision });
  const [locale, setLocale] = useState("fa");
  const [mode, setMode] = useState("edit"); // edit | preview
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [isPending, startTransition] = useTransition();

  const dirty = doc !== saved.doc;
  const editing = mode === "edit";

  useEffect(() => {
    if (!dirty) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // حالت ویرایش: چیزی حذف نمی‌شود. حالت پیش‌نمایش: دقیقاً چیزی که بازدیدکننده می‌بیند.
  const { profile, notes } = useMemo(
    () => resolveProfile(doc, locale, context, { edit: editing }),
    [doc, locale, context, editing],
  );

  // شمارنده‌ی ترجمه‌ی هر زبان (بر اساس نمای نهایی)
  const faCount = useMemo(() => resolveProfile(doc, "fa", context).notes.length, [doc, context]);
  const enCount = useMemo(() => resolveProfile(doc, "en", context).notes.length, [doc, context]);

  // API ویرایش که به همه‌ی کامپوننت‌های داخل صفحه می‌رسد (EditProvider)
  const editApi = useMemo(
    () => ({
      locale,
      setText: (target, text) => setDoc((d) => ops.setLocalizedValue(d, target, locale, text)),
      addMenu: () => {
        const key = ops.newMenuKey();
        setDoc((d) => ops.addMenu(d, key));
        return key;
      },
      deleteMenu: (key) => setDoc((d) => ops.deleteMenu(d, key)),
      moveMenu: (key, delta) => setDoc((d) => ops.moveMenu(d, key, delta)),
      addBlock: (scope, type) => setDoc((d) => ops.addBlock(d, scope, type, ops.newBlockId())),
      deleteBlock: (id) => setDoc((d) => ops.deleteBlock(d, id)),
      moveBlock: (id, delta) => setDoc((d) => ops.moveBlock(d, id, delta)),
    }),
    [locale],
  );

  function handleSave() {
    setFeedback(null);
    startTransition(async () => {
      const result = await saveProfileDraft(doc, saved.revision);
      if (result.ok) {
        setSaved({ doc, revision: result.revision });
        setFeedback({ ok: true, text: "پیش‌نویس ذخیره شد." });
      } else {
        setFeedback({ ok: false, text: result.message });
      }
    });
  }

  const dir = locale === "fa" ? "rtl" : "ltr";

  return (
    <div className="flex flex-col gap-4">
      {/* نوار ابزار: ثابت بالای صفحه */}
      <div className="sticky top-16 z-20 -mx-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Segmented
            label="زبان محتوا"
            value={locale}
            onChange={setLocale}
            options={[
              { value: "fa", label: "فارسی" },
              { value: "en", label: "English" },
            ]}
          />
          <Segmented
            label="نمایش"
            value={mode}
            onChange={setMode}
            options={[
              { value: "edit", label: "ویرایش" },
              { value: "preview", label: "پیش‌نمایش نهایی" },
            ]}
          />
          <div className="relative">
            <button
              type="button"
              onClick={() => setPaletteOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-600 hover:bg-neutral-50"
              aria-expanded={paletteOpen}
            >
              <Palette className="size-3.5" />
              رنگ صفحه
              <span className="size-3.5 rounded-full" style={{ backgroundColor: doc.theme.primaryColor }} />
            </button>
            {paletteOpen && (
              <div className="absolute start-0 top-full z-30 mt-2 flex gap-2 rounded-xl border border-neutral-200 bg-white p-3 shadow-lg">
                {PALETTE.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    aria-pressed={doc.theme.primaryColor === color}
                    onClick={() => {
                      setDoc((d) => ({ ...d, theme: { ...d.theme, primaryColor: color } }));
                      setPaletteOpen(false);
                    }}
                    className={`size-8 rounded-full ring-offset-2 ${
                      doc.theme.primaryColor === color ? "ring-2 ring-neutral-900" : "hover:ring-2 hover:ring-neutral-300"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <TranslationChip label="فارسی" count={faCount} />
          <TranslationChip label="English" count={enCount} />
          {feedback && (
            <p role="status" className={`text-xs ${feedback.ok ? "text-secondary-700" : "text-red-600"}`}>
              {feedback.text}
            </p>
          )}
          {dirty && !isPending && <span className="text-xs text-amber-700">تغییرات ذخیره‌نشده</span>}
          <Button type="button" onClick={handleSave} disabled={!dirty || isPending}>
            {isPending ? "در حال ذخیره..." : "ذخیره‌ی پیش‌نویس"}
          </Button>
        </div>
      </div>

      {editing ? (
        <p className="text-xs leading-6 text-neutral-500">
          روی هر متن کلیک کن و تایپ کن. کادر نارنجی یعنی در این زبان هنوز چیزی نوشته نشده. ماوس را روی یک بلوک ببر تا
          ابزار جابه‌جایی و حذف بیاید؛ از «+ منو جدید» و «+ افزودن بلوک» برای ساختن بخش تازه استفاده کن.
        </p>
      ) : (
        notes.length > 0 && (
          <details open className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
            <summary className="cursor-pointer font-semibold">
              {notes.length} مورد در این زبان نمایش داده نمی‌شود (ترجمه ندارد)
            </summary>
            <ul className="mt-2 list-disc space-y-1 ps-5">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </details>
        )
      )}

      {/* خود صفحه‌ی پروفایل؛ در حالت ویرایش همه‌چیزش قابل‌کلیک است */}
      <div
        dir={dir}
        lang={locale}
        className="overflow-hidden rounded-2xl border border-neutral-300 bg-surface"
        onClickCapture={(e) => {
          if (e.target.closest("a")) e.preventDefault(); // از پنل بیرون نرو
        }}
      >
        <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Asia/Tehran">
          {editing ? (
            <EditProvider value={editApi}>
              <ProfileRenderer profile={profile} />
            </EditProvider>
          ) : (
            <ProfileRenderer profile={profile} />
          )}
        </NextIntlClientProvider>
      </div>
    </div>
  );
}