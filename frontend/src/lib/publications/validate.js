import { isHttpUrl } from "@/lib/profile/validators";

export const VENUE_TYPES = [
  { value: "journal", label: "مجله" },
  { value: "conference", label: "کنفرانس" },
  { value: "book", label: "کتاب" },
  { value: "chapter", label: "فصل کتاب" },
  { value: "thesis", label: "پایان‌نامه" },
  { value: "other", label: "سایر" },
];
export const VENUE_LABELS = Object.fromEntries(VENUE_TYPES.map((t) => [t.value, t.label]));

export const LIMITS = {
  title: 500, venue: 300, volume: 20, issue: 20, pages: 30, doi: 200, url: 500,
  abstract: 3000, keywords: 10, keyword: 60, authors: 30, author: 120,
};

const DOI_RE = /^10\.\d{4,9}\/\S+$/;

const toLatinDigits = (s) =>
  String(s ?? "")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

// «https://doi.org/10.1109/X.1»، «doi:10.1109/X.1» و «10.1109/X.1» همه یکی‌اند. DOI به حروف حساس نیست.
export function normalizeDoi(raw) {
  return String(raw ?? "")
    .trim()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
    .replace(/^doi:\s*/i, "")
    .toLowerCase();
}

const lines = (text) => String(text ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
const commaList = (text) => String(text ?? "").split(/[,،]/).map((s) => s.trim()).filter(Boolean);

/** خروجی: { فیلد: پیام خطا } (خالی = معتبر) */
export function validatePublication(v) {
  const e = {};
  const max = (key, value, limit) => {
    if (String(value ?? "").trim().length > limit) e[key] = `حداکثر ${limit} کاراکتر.`;
  };

  if (!String(v.title ?? "").trim()) e.title = "عنوان مقاله الزامی است.";
  max("title", v.title, LIMITS.title);
  max("titleEn", v.titleEn, LIMITS.title);

  if (!String(v.venue ?? "").trim()) e.venue = "نام نشریه یا کنفرانس الزامی است.";
  max("venue", v.venue, LIMITS.venue);

  if (!VENUE_TYPES.some((t) => t.value === v.venueType)) e.venueType = "نوع انتشار نامعتبر است.";

  const year = Number(toLatinDigits(v.year).trim());
  const maxYear = new Date().getFullYear() + 1;
  if (!Number.isInteger(year) || year < 1900 || year > maxYear) e.year = `سال باید عددی بین 1900 و ${maxYear} باشد.`;

  max("volume", v.volume, LIMITS.volume);
  max("issue", v.issue, LIMITS.issue);
  max("pages", v.pages, LIMITS.pages);

  const doi = normalizeDoi(v.doi);
  if (doi && !DOI_RE.test(doi)) e.doi = "قالب DOI نامعتبر است (مثال: 10.1109/ABC.2024.123).";
  else max("doi", doi, LIMITS.doi);

  const url = String(v.url ?? "").trim();
  if (url && !isHttpUrl(url)) e.url = "آدرس باید با https:// شروع شود.";
  max("url", url, LIMITS.url);

  const others = lines(v.otherAuthors);
  if (others.length > LIMITS.authors - 1) e.otherAuthors = `حداکثر ${LIMITS.authors - 1} نویسنده‌ی دیگر.`;
  else if (others.some((n) => n.length > LIMITS.author)) e.otherAuthors = `نام هر نویسنده حداکثر ${LIMITS.author} کاراکتر.`;

  const keywords = commaList(v.keywords);
  if (keywords.length > LIMITS.keywords) e.keywords = `حداکثر ${LIMITS.keywords} کلیدواژه.`;
  else if (keywords.some((k) => k.length > LIMITS.keyword)) e.keywords = `هر کلیدواژه حداکثر ${LIMITS.keyword} کاراکتر.`;

  max("abstract", v.abstract, LIMITS.abstract);
  return e;
}

/** مقدارهای فرم → شکل Publication قرارداد (فقط بعد از معتبر بودن صدا زده شود) */
export function cleanPublication(v, ownerName) {
  const opt = (value) => String(value ?? "").trim() || null;
  return {
    title: String(v.title).trim(),
    titleEn: opt(v.titleEn),
    authors: [
      { name: ownerName, isOwner: true },
      ...lines(v.otherAuthors).map((name) => ({ name, isOwner: false })),
    ],
    venue: String(v.venue).trim(),
    venueType: v.venueType,
    year: Number(toLatinDigits(v.year).trim()),
    volume: opt(v.volume),
    issue: opt(v.issue),
    pages: opt(v.pages),
    doi: normalizeDoi(v.doi) || null,
    url: opt(v.url),
    abstract: opt(v.abstract),
    keywords: commaList(v.keywords),
    openAccess: Boolean(v.openAccess),
  };
}

// Publication → مقدارهای فرم ویرایش
export function toFormValues(pub) {
  return {
    title: pub.title,
    titleEn: pub.titleEn ?? "",
    venue: pub.venue,
    venueType: pub.venueType,
    year: String(pub.year),
    volume: pub.volume ?? "",
    issue: pub.issue ?? "",
    pages: pub.pages ?? "",
    doi: pub.doi ?? "",
    url: pub.url ?? "",
    keywords: (pub.keywords ?? []).join("، "),
    openAccess: pub.openAccess,
    abstract: pub.abstract ?? "",
    otherAuthors: pub.authors.filter((a) => !a.isOwner).map((a) => a.name).join("\n"),
  };
}