import { getPubStore } from "./mock/publications";
import { getApprovalPolicy } from "./settings";
import { logProfessorEvent } from "./audit";
import {
  notifyProfessor,
  notifyReviewers,
  resolveNotifications,
  retractNotifications,
} from "./notifications";
import { cleanPublication, validatePublication } from "@/lib/publications/validate";
import { normalizeText } from "@/lib/text";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

const alive = () => getPubStore().items.filter((p) => !p.deletedAt);

// آنچه استاد آخرین بار فرستاده (اگر پیشنهادی در انتظار است)، وگرنه خودِ نسخه‌ی منتشرشده
const effective = (p) => (p.proposal ? { ...p, ...p.proposal.data } : p);
const liveOnly = ({ proposal, ...rest }) => rest;

// شکل خروجی برای پنل استاد: داده‌ی مؤثر + وضعیت تأیید
function present(p) {
  const { proposal, ...rest } = effective(p);
  return {
    ...rest,
    isLive: p.live,
    approval: p.proposal ? { state: p.proposal.status, reviewNote: p.proposal.reviewNote } : null,
  };
}

const byNewest = (a, b) =>
  effective(b).year - effective(a).year || b.createdAt.localeCompare(a.createdAt);

// تکراری: همان DOI، یا (برای مقاله‌ی بدون DOI) همان عنوان و سال
function findDuplicate(clean, ignoreId) {
  for (const p of alive()) {
    if (p.id === ignoreId) continue;
    const e = effective(p);
    if (clean.doi && e.doi === clean.doi) {
      return { id: p.id, field: "doi", message: "مقاله‌ای با این DOI قبلاً ثبت شده است." };
    }
    if (
      !clean.doi &&
      !e.doi &&
      e.year === clean.year &&
      normalizeText(e.title) === normalizeText(clean.title)
    ) {
      return { id: p.id, field: "title", message: "مقاله‌ای با همین عنوان و سال قبلاً ثبت شده است." };
    }
  }
  return null;
}

const ownerOf = (p) => p.authors.find((a) => a.isOwner)?.name ?? "";

/** قرارداد: GET /panel/publications */
export async function listPublications({ q = "", year, type, page = 1, pageSize = 8 } = {}) {
  if (!USE_MOCKS) return real();
  const needle = normalizeText(q);
  const rows = alive()
    .filter((p) => {
      const e = effective(p);
      if (year && e.year !== year) return false;
      if (type && e.venueType !== type) return false;
      if (!needle) return true;
      return [e.title, e.titleEn, e.venue, e.doi, ...e.keywords, ...e.authors.map((a) => a.name)].some(
        (f) => normalizeText(f).includes(needle),
      );
    })
    .sort(byNewest);
  const start = (page - 1) * pageSize;
  return structuredClone({
    items: rows.slice(start, start + pageSize).map(present),
    page,
    pageSize,
    total: rows.length,
  });
}

export async function getPublicationYears() {
  if (!USE_MOCKS) return real();
  return [...new Set(alive().map((p) => effective(p).year))].sort((a, b) => b - a);
}

/** قرارداد: POST /panel/publications ← 422 validation_error | 409 duplicate (با existingId) */
export async function createPublication(values, ownerName) {
  if (!USE_MOCKS) return real();
  const errors = validatePublication(values);
  if (Object.keys(errors).length > 0) return { ok: false, code: "validation_error", errors };

  const clean = cleanPublication(values, ownerName);
  const dup = findDuplicate(clean, null);
  if (dup) return { ok: false, code: "duplicate", errors: { [dup.field]: dup.message }, existingId: dup.id };

  const { requireApproval } = await getApprovalPolicy();
  const store = getPubStore();
  store.seq += 1;
  const now = new Date().toISOString();
  const item = {
    id: `pub_${store.seq}`,
    ...clean,
    citationsCount: null,
    fileId: null,
    status: "published",
    live: !requireApproval,
    proposal: requireApproval
      ? { data: clean, status: "pending_approval", reviewNote: null, submittedAt: now }
      : null,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  store.items.push(item);

  if (requireApproval) {
    notifyReviewers({
      type: "review_requested",
      title: "مقاله‌ی جدید برای بازبینی",
      body: `${ownerName}: «${clean.title}»`,
      link: `/panel/review/${item.id}`,
    });
  }
  logProfessorEvent({
    actor: ownerName,
    text: requireApproval ? "مقاله‌ی جدید را برای تأیید ثبت کرد" : "مقاله‌ی جدید را منتشر کرد",
  });
  return { ok: true, pending: requireApproval, item: structuredClone(present(item)) };
}

/** قرارداد: PATCH /panel/publications/{id} */
export async function updatePublication(id, values) {
  if (!USE_MOCKS) return real();
  const existing = alive().find((p) => p.id === id);
  if (!existing) return { ok: false, code: "not_found", errors: {}, message: "مقاله پیدا نشد." };

  const errors = validatePublication(values);
  if (Object.keys(errors).length > 0) return { ok: false, code: "validation_error", errors };

  const clean = cleanPublication(values, ownerOf(existing));
  const dup = findDuplicate(clean, id);
  if (dup) return { ok: false, code: "duplicate", errors: { [dup.field]: dup.message }, existingId: dup.id };

  const { requireApproval } = await getApprovalPolicy();
  const now = new Date().toISOString();

  if (requireApproval) {
    // نسخه‌ی منتشرشده دست‌نخورده می‌ماند؛ تغییر فقط به‌عنوان «پیشنهاد» ثبت می‌شود
    existing.proposal = { data: clean, status: "pending_approval", reviewNote: null, submittedAt: now };
    if (!existing.live) Object.assign(existing, clean); // هنوز منتشر نشده: همان ردیف نمایش داده می‌شود
    existing.updatedAt = now;

    resolveNotifications(`/panel/review/${existing.id}`); // اعلان ارسال قبلی همین مقاله بسته می‌شود
    notifyReviewers({
      type: "review_requested",
      title: existing.live ? "ویرایش مقاله برای بازبینی" : "مقاله‌ی جدید برای بازبینی",
      body: `${ownerOf(existing)}: «${clean.title}»`,
      link: `/panel/review/${existing.id}`,
    });
    logProfessorEvent({ actor: ownerOf(existing), text: "ویرایش مقاله را برای تأیید ارسال کرد" });
    return { ok: true, pending: true, item: structuredClone(present(existing)) };
  }

  Object.assign(existing, clean, { live: true, proposal: null, updatedAt: now });
  resolveNotifications(`/panel/review/${existing.id}`); // اگر درخواست بازی بود، دیگر معنا ندارد
  logProfessorEvent({ actor: ownerOf(existing), text: "مقاله را ویرایش کرد" });
  return { ok: true, pending: false, item: structuredClone(present(existing)) };
}

/** قرارداد: DELETE /panel/publications/{id} (soft delete) */
export async function deletePublication(id) {
  if (!USE_MOCKS) return real();
  const existing = alive().find((p) => p.id === id);
  if (!existing) return { ok: false, message: "مقاله پیدا نشد." };
  existing.deletedAt = new Date().toISOString();
  retractNotifications(`/panel/review/${id}`); // درخواست بازبینی این مقاله دیگر وجود ندارد
  logProfessorEvent({ actor: ownerOf(existing), text: "یک مقاله را حذف کرد" });
  return { ok: true };
}

/** فقط مقالات منتشرشده (live): برای بلوک «فهرست مقالات» و آمار پروفایل */
export async function listPublicationsForProfile() {
  if (!USE_MOCKS) return real();
  return structuredClone(
    alive()
      .filter((p) => p.live && p.status === "published")
      .sort(byNewest)
      .map(liveOnly),
  );
}

// ---------- برای بازبینی (فقط از review.js صدا زده می‌شود) ----------
export function listPendingPublications() {
  return structuredClone(
    alive()
      .filter((p) => p.proposal?.status === "pending_approval")
      .map((p) => ({
        id: p.id,
        isNew: !p.live,
        submittedAt: p.proposal.submittedAt,
        before: p.live ? liveOnly(p) : null,
        after: p.proposal.data,
      })),
  );
}

export function getPublicationRequest(id) {
  const p = alive().find((x) => x.id === id);
  if (!p?.proposal) return null;
  return structuredClone({
    id,
    isNew: !p.live,
    status: p.proposal.status,
    reviewNote: p.proposal.reviewNote,
    submittedAt: p.proposal.submittedAt,
    before: p.live ? liveOnly(p) : null,
    after: p.proposal.data,
  });
}

export function decidePublication(id, decision, note) {
  const row = alive().find((p) => p.id === id);
  if (!row?.proposal || row.proposal.status !== "pending_approval") {
    return { ok: false, message: "این درخواست دیگر در انتظار بررسی نیست." };
  }
  const title = row.proposal.data.title;

  if (decision === "approve") {
    Object.assign(row, row.proposal.data, {
      live: true,
      proposal: null,
      updatedAt: new Date().toISOString(),
    });
    notifyProfessor({
      type: "review_approved",
      title: "مقاله‌ی شما تأیید و منتشر شد",
      body: `«${title}»`,
      link: "/panel/publications",
    });
  } else {
    row.proposal.status = decision === "reject" ? "rejected" : "changes_requested";
    row.proposal.reviewNote = note || null;

    notifyProfessor({
      type: decision === "reject" ? "review_rejected" : "review_changes",
      title: decision === "reject" ? "مقاله‌ی شما رد شد" : "برای مقاله‌ی شما اصلاح خواسته شد",
      body: `«${title}»: ${note}`,
      link: "/panel/publications",
    });
  }
  return { ok: true };
}