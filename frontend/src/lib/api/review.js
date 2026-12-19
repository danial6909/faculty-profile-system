import { getMockContext } from "./mock/draft";
import { mockStore } from "./draft";
import { notifyProfessor, resolveNotifications } from "./notifications";
import {
  decidePublication,
  getPublicationRequest,
  listPendingPublications,
} from "./publications";
import { logProfessorEvent } from "./audit";
import { canIn } from "@/lib/permissions";
import { diffDocuments } from "@/lib/profile/diff";
import { diffPublication } from "@/lib/publications/diff";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

const isPublicationId = (id) => String(id).startsWith("pub_");

// کنترل دسترسی در «سرور»: مدیر فقط درخواست‌های محدوده‌ی خودش را می‌بیند
function allowed(me) {
  const ctx = getMockContext();
  return canIn(me, "profile.approve", {
    facultyId: ctx.faculty.id,
    departmentId: ctx.department.id,
  });
}

function professorInfo() {
  const ctx = getMockContext();
  return {
    id: ctx.slug,
    fullName: mockStore().document.identity.fullName.fa,
    faculty: ctx.faculty.name.fa,
    department: ctx.department.name.fa,
  };
}

function describeProfile(v) {
  return {
    kind: "profile",
    versionId: v.versionId,
    versionNo: v.versionNo,
    status: v.status,
    submittedAt: v.createdAt,
    note: v.note,
    reviewNote: v.reviewNote ?? null,
    professor: {
      ...professorInfo(),
      fullName: v.document.identity.fullName.fa,
    },
  };
}

/** قرارداد: GET /review/requests?status=pending_approval */
export async function listReviewRequests(me) {
  if (!USE_MOCKS) return real();
  if (!allowed(me)) return [];
  const store = mockStore();

  const profiles = store.versions
    .filter((v) => v.status === "pending_approval")
    .map((v) => ({
      ...describeProfile(v),
      changesCount: diffDocuments(store.published?.document ?? null, v.document).length,
    }));

  const publications = listPendingPublications().map((p) => ({
    kind: "publication",
    versionId: p.id,
    versionNo: null,
    status: "pending_approval",
    submittedAt: p.submittedAt,
    note: null,
    title: p.after.title,
    isNew: p.isNew,
    professor: professorInfo(),
    changesCount: diffPublication(p.before, p.after).length,
  }));

  return [...profiles, ...publications].sort((a, b) =>
    b.submittedAt.localeCompare(a.submittedAt),
  );
}

/** قرارداد: GET /review/requests/{id} ← نسخه + changes */
export async function getReviewRequest(me, id) {
  if (!USE_MOCKS) return real();
  if (!allowed(me)) return null;

  if (isPublicationId(id)) {
    const p = getPublicationRequest(id);
    if (!p) return null;
    return {
      kind: "publication",
      versionId: id,
      versionNo: null,
      status: p.status,
      submittedAt: p.submittedAt,
      note: null,
      reviewNote: p.reviewNote,
      title: p.after.title,
      isNew: p.isNew,
      professor: professorInfo(),
      changes: diffPublication(p.before, p.after),
      baseVersionNo: null,
      document: null,
      baseDocument: null,
    };
  }

  const store = mockStore();
  const v = store.versions.find((x) => x.versionId === id);
  if (!v) return null;
  return {
    ...describeProfile(v),
    changes: diffDocuments(store.published?.document ?? null, v.document),
    baseVersionNo: store.published?.versionNo ?? null,
    document: structuredClone(v.document),
    baseDocument: store.published ? structuredClone(store.published.document) : null,
  };
}

// متن «فعالیت‌های اخیر»: جمله‌ی کامل بعد از نام بازبین
const LOG_TEXT = {
  approve: (what) => `${what} را تأیید کرد`,
  changes: (what) => `برای ${what} درخواست اصلاح ثبت کرد`,
  reject: (what) => `${what} را رد کرد`,
};

const NEXT_STATUS = {
  approve: "published",
  changes: "changes_requested",
  reject: "rejected",
};

const NOTIFY = {
  approve: (v) => ({
    type: "review_approved",
    title: "پروفایل شما تأیید و منتشر شد",
    body: `نسخه‌ی ${v.versionNo} اکنون در سایت عمومی نمایش داده می‌شود.`,
    link: "/panel/profile",
  }),
  changes: (v, text) => ({
    type: "review_changes",
    title: "مدیر درخواست اصلاح داده است",
    body: text,
    link: "/panel/profile",
  }),
  reject: (v, text) => ({
    type: "review_rejected",
    title: "درخواست شما رد شد",
    body: text,
    link: "/panel/profile",
  }),
};

/** قرارداد: POST /review/requests/{id}/approve | reject | request-changes */
export async function decideRequest(me, id, decision, note) {
  if (!USE_MOCKS) return real();
  if (!allowed(me)) return { ok: false, message: "شما اجازه‌ی بازبینی این درخواست را ندارید." };
  if (!NEXT_STATUS[decision]) return { ok: false, message: "تصمیم نامعتبر است." };

  const text = String(note ?? "").trim().slice(0, 1000);
  if (decision !== "approve" && !text) {
    return {
      ok: false,
      message: decision === "reject" ? "دلیل رد الزامی است." : "توضیح اصلاح الزامی است.",
    };
  }

  // درخواست مقاله
  if (isPublicationId(id)) {
    const result = decidePublication(id, decision, text);
    if (result.ok) {
      logProfessorEvent({
        actor: me.displayName,
        text: LOG_TEXT[decision](`مقاله‌ی ${professorInfo().fullName}`),
      });
      resolveNotifications(`/panel/review/${id}`); // اعلان «درخواست جدید» برای همه‌ی بازبین‌ها بسته می‌شود
    }
    return result;
  }

  // درخواست پروفایل
  const store = mockStore();
  const v = store.versions.find((x) => x.versionId === id);
  if (!v) return { ok: false, message: "درخواست پیدا نشد." };
  if (v.status !== "pending_approval") {
    return { ok: false, message: "این درخواست دیگر در انتظار بررسی نیست." };
  }

  v.reviewNote = text || null;
  v.reviewedBy = me.displayName;
  v.reviewedAt = new Date().toISOString();
  v.status = NEXT_STATUS[decision];

  if (decision === "approve") {
    for (const x of store.versions) {
      if (x.status === "published" && x !== v) x.status = "superseded";
    }
    store.published = { versionNo: v.versionNo, document: structuredClone(v.document) };
  }

  logProfessorEvent({
    actor: me.displayName,
    text: LOG_TEXT[decision](`پروفایل ${professorInfo().fullName}`),
  });
  resolveNotifications(`/panel/review/${id}`);
  notifyProfessor(NOTIFY[decision](v, text));
  return { ok: true };
}