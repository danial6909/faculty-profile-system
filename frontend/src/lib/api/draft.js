import { createMockDocument, getMockContext } from "./mock/draft";
import { getApprovalPolicy, getLanguagePolicy } from "./settings";
import { listPublicationsForProfile } from "./publications";
import { reviewDocument } from "@/lib/profile/validate";
import { notifyReviewers, resolveNotifications } from "./notifications";
import { logProfessorEvent } from "./audit";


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

// فقط برای ماژول review (Mock)
export const mockStore = () => store;

const sameDoc = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const hasUnpublished = () => !store.published || !sameDoc(store.document, store.published.document);
const OPEN = ["pending_approval", "changes_requested", "rejected"];

// آخرین درخواستِ باز (در انتظار، نیازمند اصلاح یا ردشده) که از نسخه‌ی منتشرشده جدیدتر است
function latestRequest() {
  const v = [...store.versions].reverse().find((x) => OPEN.includes(x.status));
  if (!v || v.versionNo <= (store.published?.versionNo ?? 0)) return null;
  return { versionNo: v.versionNo, status: v.status, note: v.note, reviewNote: v.reviewNote ?? null };
}

/** قرارداد: GET /panel/profile/draft */
export async function getDraft() {
  if (!USE_MOCKS) return real();
  return structuredClone({
    revision: store.revision,
    document: store.document,
    publishedNo: store.published?.versionNo ?? null,
    hasUnpublishedChanges: hasUnpublished(),
    request: latestRequest(),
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
 * اعتبارسنجی بر اساس سیاست زبان اینجا (سمت «سرور») هم انجام می‌شود. سیاست تأیید تعیین می‌کند
 * نتیجه «منتشر شد» باشد یا «در انتظار تأیید».
 */
export async function submitDraft(note) {
  if (!USE_MOCKS) return real();
  const [policy, approval, ctx] = await Promise.all([getLanguagePolicy(), getApprovalPolicy(), getProfessorContext()]);
  const { blocking } = reviewDocument(store.document, ctx, policy);
  if (blocking.length > 0) return { ok: false, issues: blocking };

  store.seq += 1;
  const version = {
    versionId: `v${store.seq}`,
    versionNo: store.seq,
    createdAt: new Date().toISOString(),
    createdBy: "شما",
    note: note?.trim() || null,
    reviewNote: null,
    document: structuredClone(store.document),
  };

  // هر درخواست باز قبلی با این ارسال جدید جایگزین می‌شود
    for (const v of store.versions) {
    if (!OPEN.includes(v.status)) continue;
    if (v.status === "pending_approval") resolveNotifications(`/panel/review/${v.versionId}`);
    v.status = "superseded";
  }

  if (approval.requireApproval) {
    store.versions.push({ ...version, status: "pending_approval" });
     logProfessorEvent({ actor: version.document.identity.fullName.fa, text: "تغییرات پروفایل را برای تأیید ارسال کرد" });
    notifyReviewers({
      type: "review_requested",
      title: "درخواست جدید برای بازبینی",
      body: `${version.document.identity.fullName.fa} تغییرات پروفایل را برای تأیید ارسال کرد.`,
      link: `/panel/review/${version.versionId}`,
    });
    return { ok: true, status: "pending_approval", versionNo: version.versionNo };
  }

  for (const v of store.versions) if (v.status === "published") v.status = "superseded";
  store.versions.push({ ...version, status: "published" });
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