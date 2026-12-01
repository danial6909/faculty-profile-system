// توابع قالب‌بندی مشترک (عدد خام → رشته‌ی نمایشی)

export function formatNumber(value, locale) {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US").format(value);
}

// "10:00" → "۱۰:۰۰" در فارسی
export function localizeDigits(text, locale) {
  if (locale !== "fa") return String(text);
  return String(text).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
}

// قرارداد: روز هفته با کلید انگلیسی (mon, tue, ...). ۱ ژانویه ۲۰۲۴ دوشنبه بود.
const WEEKDAY_INDEX = { mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 7 };

export function weekdayName(key, locale) {
  const day = WEEKDAY_INDEX[key];
  if (!day) return key;
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
    weekday: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2024, 0, day)));
}

// سال شروع/پایان (عدد میلادی) → "2011 - 2015" یا "2021 - اکنون"
export function formatYearRange(start, end, locale, presentLabel) {
  const fmt = (y) =>
    new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", { useGrouping: false }).format(y);
  if (start && end) return `${fmt(start)} - ${fmt(end)}`;
  if (start) return `${fmt(start)} - ${presentLabel}`;
  if (end) return fmt(end);
  return "";
}