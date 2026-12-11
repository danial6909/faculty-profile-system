import { createMockDocument, getMockContext } from "./mock/draft";
import { getLanguagePolicy } from "./settings";
import { reviewDocument } from "@/lib/profile/validate";
import { listPublicationsForProfile } from "./publications";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

// Mock: در حافظه‌ی پروسه‌ی سرور. با ری‌استارت سرور به حالت اول برمی‌گردد.
const store = (globalThis.__mockProfileStore ??= {
  revision: 1,
  document: createMockDocument(),
  versions: [],
  seq: 0,
  published: null, // { versionNo, document }
});

const sameDoc = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const hasUnpublished = () => !store.published || !sameDoc(store.document, store.published.document);

/** قرارداد: GET /panel/profile/draft */
export async function getDraft() {
  if (!USE_MOCKS) return real();
  return structuredClone({
    revision: store.revision,
    document: store.document,
    publishedNo: store.published?.versionNo ?? null,
    hasUnpublishedChanges: hasUnpublished(),
  });
}

/** قرارداد: PUT /panel/profile/draft با If-Match (قفل خوش‌بینانه) */
export async function saveDraft(document, revision) {
  if (!USE_MOCKS) return real();
  if (revision !== store.revision) {
    const err = new Error("revision_conflict");
    err.code = "revision_conflict";
    throw err;
  }
  store.document = structuredClone(document);
  store.revision += 1;
  return { revision: store.revision, savedAt: new Date().toISOString(), hasUnpublishedChanges: hasUnpublished() };
}

/**
 * قرارداد: POST /panel/profile/draft/submit
 * اعتبارسنجی بر اساس سیاست زبان اینجا (سمت «سرور») هم انجام می‌شود، نه فقط در مرورگر.
 */
export async function submitDraft(note) {
  if (!USE_MOCKS) return real();
  const [policy, ctx] = await Promise.all([getLanguagePolicy(), getProfessorContext()]);
  const { blocking } = reviewDocument(store.document, ctx, policy);
  if (blocking.length > 0) return { ok: false, issues: blocking };

  store.seq += 1;
  for (const v of store.versions) if (v.status === "published") v.status = "superseded";
  const version = {
    versionId: `v${store.seq}`,
    versionNo: store.seq,
    status: "published", // تأیید مدیر در مرحله‌ی بعد؛ فعلاً انتشار مستقیم
    createdAt: new Date().toISOString(),
    createdBy: "شما",
    note: note?.trim() || null,
    document: structuredClone(store.document),
  };
  store.versions.push(version);
  store.published = { versionNo: version.versionNo, document: structuredClone(store.document) };
  return { ok: true, status: "published", versionNo: version.versionNo };
}

/** قرارداد: GET /panel/profile/versions (بدون سند) */
export async function listVersions() {
  if (!USE_MOCKS) return real();
  return store.versions.map(({ document, ...meta }) => meta).reverse();
}

/** قرارداد: POST /panel/profile/versions/{id}/restore ← یک draft جدید از نسخه‌ی قدیمی */
export async function restoreVersion(versionId) {
  if (!USE_MOCKS) return real();
  const version = store.versions.find((v) => v.versionId === versionId);
  if (!version) throw new Error("نسخه پیدا نشد.");
  store.document = structuredClone(version.document);
  store.revision += 1;
  return structuredClone({ revision: store.revision, document: store.document, hasUnpublishedChanges: hasUnpublished() });
}

/** نسخه‌ی منتشرشده‌ی یک استاد (برای ساخت صفحه‌ی عمومی در Mock) */
export async function getPublishedDocument(slug) {
  if (!USE_MOCKS) return real();
  if (slug !== getMockContext().slug) return null;
  return store.published ? structuredClone(store.published.document) : null;
}


/** داده‌ی فقط‌خواندنی استاد: دانشکده، رتبه و مقالات. آمار از جدول انتشارات محاسبه می‌شود (قرارداد) */
export async function getProfessorContext() {
  if (!USE_MOCKS) return real();
  const publications = await listPublicationsForProfile();
  const cited = publications.map((p) => p.citationsCount).filter((c) => c != null);
  return {
    ...getMockContext(),
    publications,
    stats: {
      articlesCount: publications.length,
      citationsCount: cited.length > 0 ? cited.reduce((a, b) => a + b, 0) : null, // null = نمایش داده نمی‌شود
      hIndex: null,
    },
  };
}