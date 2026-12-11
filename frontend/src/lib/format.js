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

// سال میلادی بدون جداکننده‌ی هزارگان: 2024 → «۲۰۲۴» یا "2024"
export function formatYear(year, locale) {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", { useGrouping: false }).format(year);
}

// حروف اول نام برای آواتار جایگزین: «دکتر علیرضا رضایی» → «ع ر»، "Dr. Alireza Rezaei" → "AR"
export function initialsOf(fullName, locale) {
  const words = String(fullName ?? "")
    .replace(/^(دکتر|مهندس|پروفسور|Dr\.?|Prof\.?|Eng\.?)\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "";
  const first = [...words[0]][0];
  const last = words.length > 1 ? [...words[words.length - 1]][0] : "";
  return locale === "fa" ? [first, last].filter(Boolean).join(" ") : `${first}${last}`.toUpperCase();
}