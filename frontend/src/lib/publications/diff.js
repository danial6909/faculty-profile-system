import { VENUE_LABELS } from "./validate";

const FIELDS = [
  ["title", "عنوان"],
  ["titleEn", "عنوان انگلیسی"],
  ["venue", "نشریه یا کنفرانس"],
  ["venueType", "نوع انتشار"],
  ["year", "سال"],
  ["volume", "جلد"],
  ["issue", "شماره"],
  ["pages", "صفحات"],
  ["doi", "DOI"],
  ["url", "پیوند"],
  ["authors", "نویسندگان"],
  ["keywords", "کلیدواژه‌ها"],
  ["openAccess", "دسترسی آزاد"],
  ["abstract", "چکیده"],
];

function fmt(key, value) {
  if (key === "authors") return (value ?? []).map((a) => a.name).join("، ");
  if (key === "keywords") return (value ?? []).join("، ");
  if (key === "openAccess") return value ? "بله" : "خیر";
  if (key === "venueType") return VENUE_LABELS[value] ?? value ?? "";
  return value == null ? "" : String(value);
}

/** تغییرات بین نسخه‌ی منتشرشده‌ی مقاله (before، شاید null) و آنچه استاد فرستاده (after) */
export function diffPublication(before, after) {
  const out = [];
  for (const [key, label] of FIELDS) {
    const b = before ? fmt(key, before[key]) : "";
    const a = fmt(key, after[key]);
    if (a === b) continue;
    out.push({
      section: "مشخصات مقاله",
      label,
      kind: b === "" ? "added" : a === "" ? "removed" : "changed",
      before: b,
      after: a,
      locale: null,
    });
  }
  return out;
}