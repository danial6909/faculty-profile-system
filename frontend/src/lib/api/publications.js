import { getPubStore } from "./mock/publications";
import { cleanPublication, validatePublication } from "@/lib/publications/validate";
import { normalizeText } from "@/lib/text";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

const alive = () => getPubStore().items.filter((p) => !p.deletedAt);
const byNewest = (a, b) => b.year - a.year || b.createdAt.localeCompare(a.createdAt);

// تکراری: همان DOI، یا (برای مقاله‌ی بدون DOI) همان عنوان و سال
function findDuplicate(clean, ignoreId) {
  for (const p of alive()) {
    if (p.id === ignoreId) continue;
    if (clean.doi && p.doi === clean.doi) {
      return { id: p.id, field: "doi", message: "مقاله‌ای با این DOI قبلاً ثبت شده است." };
    }
    if (!clean.doi && !p.doi && p.year === clean.year && normalizeText(p.title) === normalizeText(clean.title)) {
      return { id: p.id, field: "title", message: "مقاله‌ای با همین عنوان و سال قبلاً ثبت شده است." };
    }
  }
  return null;
}

/** قرارداد: GET /panel/publications */
export async function listPublications({ q = "", year, type, page = 1, pageSize = 8 } = {}) {
  if (!USE_MOCKS) return real();
  const needle = normalizeText(q);
  const items = alive()
    .filter((p) => {
      if (year && p.year !== year) return false;
      if (type && p.venueType !== type) return false;
      if (!needle) return true;
      return [p.title, p.titleEn, p.venue, p.doi, ...p.keywords, ...p.authors.map((a) => a.name)].some((f) =>
        normalizeText(f).includes(needle),
      );
    })
    .sort(byNewest);
  const start = (page - 1) * pageSize;
  return structuredClone({ items: items.slice(start, start + pageSize), page, pageSize, total: items.length });
}

export async function getPublicationYears() {
  if (!USE_MOCKS) return real();
  return [...new Set(alive().map((p) => p.year))].sort((a, b) => b - a);
}

/** قرارداد: POST /panel/publications ← 422 validation_error | 409 duplicate (با existingId) */
export async function createPublication(values, ownerName) {
  if (!USE_MOCKS) return real();
  const errors = validatePublication(values);
  if (Object.keys(errors).length > 0) return { ok: false, code: "validation_error", errors };

  const clean = cleanPublication(values, ownerName);
  const dup = findDuplicate(clean, null);
  if (dup) return { ok: false, code: "duplicate", errors: { [dup.field]: dup.message }, existingId: dup.id };

  const store = getPubStore();
  store.seq += 1;
  const now = new Date().toISOString();
  const item = {
    id: `pub_${store.seq}`, ...clean, citationsCount: null, fileId: null,
    status: "published", deletedAt: null, createdAt: now, updatedAt: now,
  };
  store.items.push(item);
  return { ok: true, item: structuredClone(item) };
}

/** قرارداد: PATCH /panel/publications/{id} */
export async function updatePublication(id, values) {
  if (!USE_MOCKS) return real();
  const existing = alive().find((p) => p.id === id);
  if (!existing) return { ok: false, code: "not_found", errors: {}, message: "مقاله پیدا نشد." };

  const errors = validatePublication(values);
  if (Object.keys(errors).length > 0) return { ok: false, code: "validation_error", errors };

  const ownerName = existing.authors.find((a) => a.isOwner)?.name ?? "";
  const clean = cleanPublication(values, ownerName);
  const dup = findDuplicate(clean, id);
  if (dup) return { ok: false, code: "duplicate", errors: { [dup.field]: dup.message }, existingId: dup.id };

  Object.assign(existing, clean, { updatedAt: new Date().toISOString() });
  return { ok: true, item: structuredClone(existing) };
}

/** قرارداد: DELETE /panel/publications/{id} (soft delete) */
export async function deletePublication(id) {
  if (!USE_MOCKS) return real();
  const existing = alive().find((p) => p.id === id);
  if (!existing) return { ok: false, message: "مقاله پیدا نشد." };
  existing.deletedAt = new Date().toISOString();
  return { ok: true };
}

/** مقالات منتشرشده‌ی استاد (برای بلوک «فهرست مقالات» و آمار پروفایل) */
export async function listPublicationsForProfile() {
  if (!USE_MOCKS) return real();
  return structuredClone(alive().filter((p) => p.status === "published").sort(byNewest));
}