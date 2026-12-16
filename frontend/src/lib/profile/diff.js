import { docToText } from "./rich-text-convert";
import { BLOCK_LABELS } from "./resolve";

const LABELS = {
  fullName: "نام", positionTitle: "عنوان سازمانی", summary: "معرفی کوتاه", interests: "علایق پژوهشی",
  avatarUrl: "تصویر پروفایل", officeLabel: "محل دفتر", officeHours: "ساعات حضور", email: "ایمیل", phone: "تلفن",
  value: "مقدار", visibility: "نمایش در صفحه‌ی عمومی", links: "پیوندها", orcid: "ORCID", scholar: "Google Scholar",
  github: "GitHub", researchgate: "ResearchGate", website: "وب‌سایت", primaryColor: "رنگ صفحه", text: "متن",
  doc: "متن", level: "سطح عنوان", degree: "مدرک", field: "رشته", institution: "دانشگاه", startYear: "سال شروع",
  endYear: "سال پایان", title: "عنوان", organization: "سازمان", term: "نیم‌سال", filter: "فیلتر", sort: "مرتب‌سازی",
  acceptingStudents: "پذیرش دانشجو", alt: "متن جایگزین", order: "ترتیب", day: "روز", from: "از", to: "تا",
  identity: "هویت", contact: "تماس", theme: "تم", items: "فهرست", limit: "تعداد",
};
const LOC = { fa: "فارسی", en: "English" };

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
const isLocalized = (v) => isObj(v) && "fa" in v && "en" in v && Object.keys(v).length === 2;

// همه‌ی «برگ»های یک ساختار: { path, locale, value }
function leaves(node, path = [], out = []) {
  if (isLocalized(node)) {
    for (const locale of ["fa", "en"]) {
      const v = node[locale];
      const value = Array.isArray(v) ? v.join("، ") : v && typeof v === "object" ? docToText(v) : (v ?? "");
      out.push({ path, locale, value: String(value) });
    }
  } else if (Array.isArray(node)) {
    node.forEach((item, i) => leaves(item, [...path, i], out));
  } else if (isObj(node)) {
    for (const [key, value] of Object.entries(node)) leaves(value, [...path, key], out);
  } else {
    out.push({ path, locale: null, value: node == null ? "" : String(node) });
  }
  return out;
}

const keyOf = (l) => `${l.path.join("/")}#${l.locale ?? ""}`;
const show = (value) => (value.startsWith("data:") ? "(تصویر)" : value);

function labelOf(path, locale) {
  const parts = path.map((p) => (typeof p === "number" ? `مورد ${p + 1}` : (LABELS[p] ?? p)));
  return parts.join(" ← ") + (locale ? ` (${LOC[locale]})` : "");
}

function diffLeaves(a, b, section, prefix = "") {
  const A = new Map(leaves(a).map((l) => [keyOf(l), l]));
  const B = new Map(leaves(b).map((l) => [keyOf(l), l]));
  const out = [];
  for (const key of new Set([...A.keys(), ...B.keys()])) {
    const x = A.get(key);
    const y = B.get(key);
    const ref = y ?? x;
    if (ref.path.includes("avatarMediaId")) continue;
    const before = x?.value ?? "";
    const after = y?.value ?? "";
    if (before === after) continue;
    out.push({
      section,
      label: prefix + labelOf(ref.path, ref.locale),
      kind: before === "" ? "added" : after === "" ? "removed" : "changed",
      before: show(before),
      after: show(after),
      locale: ref.locale,
    });
  }
  return out;
}

const summary = (block) =>
  leaves(block.data).map((l) => l.value).filter(Boolean).slice(0, 3).join(" · ");

function diffBlocks(aBlocks = [], bBlocks = [], section) {
  const out = [];
  const A = new Map(aBlocks.map((b) => [b.id, b]));
  const B = new Map(bBlocks.map((b) => [b.id, b]));
  const name = (b) => `بلوک «${BLOCK_LABELS[b.type] ?? b.type}»`;

  for (const b of bBlocks) {
    if (!A.has(b.id)) out.push({ section, label: `${name(b)} اضافه شد`, kind: "added", before: "", after: summary(b), locale: null });
  }
  for (const a of aBlocks) {
    if (!B.has(a.id)) out.push({ section, label: `${name(a)} حذف شد`, kind: "removed", before: summary(a), after: "", locale: null });
  }
  for (const b of bBlocks) {
    const a = A.get(b.id);
    if (a) out.push(...diffLeaves(a.data, b.data, section, `${name(b)} ← `));
  }
  const common = (list, other) => list.filter((x) => other.has(x.id)).map((x) => x.id).join();
  if (common(aBlocks, B) !== common(bBlocks, A)) {
    out.push({ section, label: "ترتیب بلوک‌ها عوض شده است", kind: "changed", before: "", after: "", locale: null });
  }
  return out;
}

// ایمیل/تلفنِ خصوصی هرگز به بازبین نشان داده نمی‌شود
const maskContact = (contact = {}) => {
  const field = (f) => (f ? { visibility: f.visibility, value: f.visibility === "public" ? f.value : "(خصوصی)" } : f);
  return { ...contact, email: field(contact.email), phone: field(contact.phone) };
};

/** فهرست تغییرات بین نسخه‌ی منتشرشده (oldDoc، شاید null) و نسخه‌ی جدید */
export function diffDocuments(oldDoc, newDoc) {
  if (!oldDoc) {
    return [{ section: "کل پروفایل", label: "اولین انتشار پروفایل", kind: "added", before: "", after: "", locale: null }];
  }

  const pick = (d) => ({
    identity: d.identity,
    contact: maskContact(d.contact),
    theme: { primaryColor: d.theme?.primaryColor },
    acceptingStudents: d.acceptingStudents,
  });
  const out = [...diffLeaves(pick(oldDoc), pick(newDoc), "اطلاعات پایه")];

  const A = new Map(oldDoc.menus.map((m) => [m.key, m]));
  const B = new Map(newDoc.menus.map((m) => [m.key, m]));

  for (const menu of newDoc.menus) {
    const section = `منوی «${menu.title.fa || menu.title.en || "بدون عنوان"}»`;
    const old = A.get(menu.key);
    if (!old) {
      out.push({ section, label: "منوی جدید اضافه شد", kind: "added", before: "", after: `${menu.blocks.length} بلوک`, locale: null });
      continue;
    }
    out.push(...diffLeaves({ title: old.title, order: old.order }, { title: menu.title, order: menu.order }, section));
    out.push(...diffBlocks(old.blocks, menu.blocks, section));
  }
  for (const menu of oldDoc.menus) {
    if (!B.has(menu.key)) {
      out.push({ section: `منوی «${menu.title.fa || menu.key}»`, label: "منو حذف شد", kind: "removed", before: `${menu.blocks.length} بلوک`, after: "", locale: null });
    }
  }
  out.push(...diffBlocks(oldDoc.sidebar, newDoc.sidebar, "سایدبار"));
  return out;
}