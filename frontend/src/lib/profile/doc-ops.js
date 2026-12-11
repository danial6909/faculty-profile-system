import { textToDoc, EMPTY_DOC } from "./rich-text-convert";

const clone = (value) => structuredClone(value);
const L = (fa = "", en = "") => ({ fa, en });
const rand = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const newMenuKey = () => `menu-${rand()}`; // [a-z0-9-] طبق قرارداد
export const newBlockId = () => `blk_${rand()}`;

// بلوکی که با شناسه پیدا می‌شود در سایدبار است یا در یکی از منوها
function findBlock(doc, id) {
  for (const list of [doc.sidebar, ...doc.menus.map((m) => m.blocks)]) {
    const index = list.findIndex((b) => b.id === id);
    if (index !== -1) return { list, index };
  }
  return null;
}

const blockOf = (doc, id) => {
  const found = findBlock(doc, id);
  return found ? found.list[found.index] : null;
};

function rootOf(doc, target) {
  if (target.block) return blockOf(doc, target.block)?.data ?? null;
  if (target.menu) return doc.menus.find((m) => m.key === target.menu) ?? null;
  return doc;
}

// نود والدِ مسیر (همه‌ی کلیدها به‌جز آخری)
function parentOf(doc, target) {
  let node = rootOf(doc, target);
  for (const key of target.path.slice(0, -1)) {
    node = node?.[key];
    if (node == null) return null;
  }
  return node;
}

/** target = { path } | { block, path } | { menu, path }  ← آخرین کلید مسیر باید یک {fa, en} باشد */
export function setLocalizedValue(doc, target, locale, text) {
  const next = clone(doc);
  const parent = parentOf(next, target);
  const holder = parent?.[target.path[target.path.length - 1]];
  if (holder == null || typeof holder !== "object") return doc;
  holder[locale] = target.kind === "richtext" ? textToDoc(text) : text;
  return next;
}

/** مقدار غیرمتنی (مثل سال) را مستقیم در مسیر می‌گذارد */
export function setValue(doc, target, value) {
  const next = clone(doc);
  const parent = parentOf(next, target);
  if (parent == null) return doc;
  parent[target.path[target.path.length - 1]] = value;
  return next;
}

// ---------- منوها ----------
export function addMenu(doc, key) {
  const next = clone(doc);
  const order = Math.max(0, ...next.menus.map((m) => m.order)) + 1;
  next.menus.push({ key, order, title: L("منوی جدید", ""), blocks: [] });
  return next;
}

export function deleteMenu(doc, key) {
  const next = clone(doc);
  next.menus = next.menus.filter((m) => m.key !== key);
  return next;
}

export function moveMenu(doc, key, delta) {
  const next = clone(doc);
  const sorted = [...next.menus].sort((a, b) => a.order - b.order); // همان آبجکت‌ها، فقط ترتیب
  const i = sorted.findIndex((m) => m.key === key);
  const j = i + delta;
  if (i === -1 || j < 0 || j >= sorted.length) return doc;
  [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
  sorted.forEach((m, index) => {
    m.order = index + 1;
  });
  return next;
}

// ---------- بلوک‌ها ----------
const FACTORIES = {
  heading: () => ({ level: 2, text: L() }),
  rich_text: () => ({ doc: { fa: EMPTY_DOC, en: EMPTY_DOC } }),
  publication_list: () => ({ filter: { limit: 10 }, sort: "year" }),
  education_list: () => ({ items: [] }),
  executive_roles_list: () => ({ items: [] }),
  teaching_list: () => ({ items: [] }),
};

export const ADDABLE_BLOCKS = [
  { type: "heading", label: "عنوان" },
  { type: "rich_text", label: "متن" },
  { type: "education_list", label: "سوابق تحصیلی" },
  { type: "executive_roles_list", label: "سوابق اجرایی" },
  { type: "teaching_list", label: "دروس" },
  { type: "publication_list", label: "فهرست مقالات" },
];

/** scope = { menu: key } | { sidebar: true } */
export function addBlock(doc, scope, type, id) {
  const factory = FACTORIES[type];
  if (!factory) return doc;
  const next = clone(doc);
  const list = scope.sidebar ? next.sidebar : next.menus.find((m) => m.key === scope.menu)?.blocks;
  if (!list) return doc;
  list.push({ id, type, data: factory() });
  return next;
}

export function deleteBlock(doc, id) {
  const next = clone(doc);
  const found = findBlock(next, id);
  if (!found) return doc;
  found.list.splice(found.index, 1);
  return next;
}

export function moveBlock(doc, id, delta) {
  const next = clone(doc);
  const found = findBlock(next, id);
  if (!found) return doc;
  const j = found.index + delta;
  if (j < 0 || j >= found.list.length) return doc;
  [found.list[found.index], found.list[j]] = [found.list[j], found.list[found.index]];
  return next;
}

// ---------- آیتم‌های داخل بلوک‌های لیستی ----------
const BLANK_ITEMS = {
  education_list: () => ({ degree: L(), field: L(), institution: L(), startYear: null, endYear: null }),
  executive_roles_list: () => ({ title: L(), organization: L(), startYear: null, endYear: null }),
  teaching_list: () => ({ title: L(), level: L(), term: L(), institution: L() }),
};

export function addListItem(doc, blockId) {
  const next = clone(doc);
  const block = blockOf(next, blockId);
  const make = block && BLANK_ITEMS[block.type];
  if (!make) return doc;
  block.data.items = [...(block.data.items ?? []), make()];
  return next;
}

export function deleteListItem(doc, blockId, index) {
  const next = clone(doc);
  const items = blockOf(next, blockId)?.data.items;
  if (!items?.[index]) return doc;
  items.splice(index, 1);
  return next;
}

export function moveListItem(doc, blockId, index, delta) {
  const next = clone(doc);
  const items = blockOf(next, blockId)?.data.items;
  const j = index + delta;
  if (!items || !items[index] || j < 0 || j >= items.length) return doc;
  [items[index], items[j]] = [items[j], items[index]];
  return next;
}

// ---------- علایق پژوهشی (به تفکیک زبان) ----------
export function addInterest(doc, locale, text) {
  const value = text.trim();
  const current = doc.identity.interests?.[locale] ?? [];
  if (!value || current.includes(value)) return doc;
  const next = clone(doc);
  next.identity.interests = { fa: [], en: [], ...next.identity.interests, [locale]: [...current, value] };
  return next;
}

export function removeInterest(doc, locale, index) {
  const current = doc.identity.interests?.[locale] ?? [];
  if (!current[index]) return doc;
  const next = clone(doc);
  next.identity.interests[locale] = current.filter((_, i) => i !== index);
  return next;
}

// ---------- آواتار ----------
export function setAvatar(doc, mediaId, url) {
  const next = clone(doc);
  next.identity.avatarMediaId = mediaId;
  next.identity.avatarUrl = url;
  return next;
}

export function removeAvatar(doc) {
  const next = clone(doc);
  next.identity.avatarMediaId = null;
  next.identity.avatarUrl = null;
  return next;
}