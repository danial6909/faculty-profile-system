import faMessages from "../../../messages/fa.json";
import { getMockContext } from "./mock/draft";
import { getProfessorContext, mockStore } from "./draft";
import { getPubStore } from "./mock/publications";
import { getApprovalPolicy, getLanguagePolicy } from "./settings";
import { listActivity } from "./audit";
import { professors } from "@/lib/mock-professors";
import { computeCompletion } from "@/lib/profile/completion";
import { can, canIn } from "@/lib/permissions";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const OPEN = ["pending_approval", "changes_requested", "rejected"];

const byYear = (items) => {
  const counts = new Map();
  for (const p of items) counts.set(p.year, (counts.get(p.year) ?? 0) + 1);
  return [...counts].sort((a, b) => a[0] - b[0]).map(([year, count]) => ({ year: String(year), count }));
};

async function professorDashboard(me) {
  const store = mockStore();
  const ctx = await getProfessorContext();
  const completion = computeCompletion(store.document, ctx);

  // چهار پیشنهاد مهم‌تر (بر اساس وزن بخش)
  const suggestions = completion.sections
    .filter((s) => s.percent < 100)
    .flatMap((s) =>
      s.missing.map((m) => ({
        message: m.message,
        section: s.label,
        weight: s.weight,
        target: m.target ?? null,
        locale: m.locale ?? null,
      })),
    )
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 4);

  const pending = getPubStore().items.filter((p) => !p.deletedAt && p.proposal?.status === "pending_approval").length;
  const open = [...store.versions]
    .reverse()
    .find((v) => OPEN.includes(v.status) && v.versionNo > (store.published?.versionNo ?? 0));

  return {
    kind: "professor",
    name: store.document.identity.fullName.fa,
    completion: { percent: completion.percent, locales: completion.locales, suggestions },
    profile: {
      publishedNo: store.published?.versionNo ?? null,
      request: open ? { versionNo: open.versionNo, status: open.status, reviewNote: open.reviewNote ?? null } : null,
    },
    publications: {
      total: ctx.publications.length,
      citations: ctx.stats.citationsCount,
      pending,
      byYear: byYear(ctx.publications),
    },
    activity: await listActivity(me),
  };
}

async function managerDashboard(me) {
  const ctx = getMockContext();
  const store = mockStore();
  const facultyNames = faMessages.Faculty;

  // اساتید قابل‌دیدن برای این مدیر: محدوده‌ی دانشکده یا سراسری
  const visible = professors.filter((p) => canIn(me, "professor.view", { facultyId: p.facultyKey }));
  const facultyCounts = new Map();
  for (const p of visible) facultyCounts.set(p.facultyKey, (facultyCounts.get(p.facultyKey) ?? 0) + 1);

  // پروفایل دارای پنل فعال (Mock: فقط یک استاد)
  const managedInScope = canIn(me, "professor.view", { facultyId: ctx.faculty.id });
  const ctxData = await getProfessorContext();
  const completion = managedInScope ? computeCompletion(store.document, ctxData) : null;

  // وضعیت درخواست‌ها: نسخه‌های پروفایل (غیر از جایگزین‌شده) + پیشنهادهای مقاله
  const statusCounts = { pending_approval: 0, published: 0, changes_requested: 0, rejected: 0 };
  if (managedInScope) {
    for (const v of store.versions) if (v.status in statusCounts) statusCounts[v.status] += 1;
    for (const p of getPubStore().items) {
      if (p.deletedAt || !p.proposal) continue;
      if (p.proposal.status in statusCounts) statusCounts[p.proposal.status] += 1;
    }
  }

  const isGlobal = me.permissions.some((p) => p.code === "professor.view" && p.scope?.type === "GLOBAL");
  const settings = can(me, "settings.manage")
    ? {
        requireApproval: (await getApprovalPolicy()).requireApproval,
        requiredLocales: (await getLanguagePolicy()).requiredForPublish,
      }
    : null;

  return {
    kind: "manager",
    name: me.displayName,
    scopeLabel: isGlobal ? "کل دانشگاه" : (me.roles[0]?.scope?.name ?? "محدوده‌ی شما"),
    pendingRequests: statusCounts.pending_approval,
    totals: {
      professors: visible.length,
      articles: visible.reduce((sum, p) => sum + p.articlesCount, 0),
      citations: visible.reduce((sum, p) => sum + p.citationsCount, 0),
    },
    professorsByFaculty: [...facultyCounts].map(([key, count]) => ({ name: facultyNames[key] ?? key, count })),
    approvalStatus: [
      { name: "در انتظار", count: statusCounts.pending_approval },
      { name: "تأییدشده", count: statusCounts.published },
      { name: "نیازمند اصلاح", count: statusCounts.changes_requested },
      { name: "ردشده", count: statusCounts.rejected },
    ],
    publicationsByYear: managedInScope ? byYear(ctxData.publications) : [],
    managed: completion
      ? [
          {
            name: store.document.identity.fullName.fa,
            completion: completion.percent,
            status: store.published ? `منتشرشده · نسخه‌ی ${store.published.versionNo}` : "هنوز منتشر نشده",
          },
        ]
      : [],
    settings,
    activity: await listActivity(me, { limit: 10 }),
  };
}

/** قرارداد: GET /dashboard/me (استاد) و GET /dashboard/summary (مدیر). خروجی بر اساس permission کاربر */
export async function getDashboard(me) {
  if (!USE_MOCKS) throw new Error("API واقعی هنوز وصل نشده است.");
  if (me.professorId) return professorDashboard(me);
  if (can(me, "profile.approve") || can(me, "professor.view")) return managerDashboard(me);
  return { kind: "none", name: me.displayName };
}