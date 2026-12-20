import faMessages from "../../../messages/fa.json";
import { getMockContext } from "./mock/draft";
import { getProfAdminStore } from "./mock/professors-admin";
import { getProfessorContext, mockStore } from "./draft";
import { logSystemEvent } from "./audit";
import { professors } from "@/lib/mock-professors";
import { computeCompletion } from "@/lib/profile/completion";
import { canIn } from "@/lib/permissions";
import { normalizeText } from "@/lib/text";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

const scopeOf = (p) => ({ facultyId: p.facultyKey, departmentId: p.groupKey });
const isActive = (slug) => !getProfAdminStore().inactive[slug];

/** قرارداد: GET /admin/professors?q=&faculty=&status=&page= ← فقط اساتید محدوده‌ی کاربر */
export async function listAdminProfessors(me, { q = "", faculty = "", status = "", page = 1, pageSize = 8 } = {}) {
  if (!USE_MOCKS) return real();

  const visible = professors.filter((p) => canIn(me, "professor.view", scopeOf(p)));
  const needle = normalizeText(q);

  const rows = visible
    .filter((p) => {
      if (faculty && p.facultyKey !== faculty) return false;
      if (status === "active" && !isActive(p.slug)) return false;
      if (status === "inactive" && isActive(p.slug)) return false;
      if (!needle) return true;
      return [p.fullName, p.fullNameEn, faMessages.Faculty[p.facultyKey], faMessages.Group[p.groupKey]].some((f) =>
        normalizeText(f).includes(needle),
      );
    })
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "fa"));

  // Mock: فقط یک استاد پروفایل کامل دارد؛ برای بقیه درصد تکمیل هنوز معنا ندارد (null)
  const managedSlug = getMockContext().slug;
  const managedCompletion =
    rows.some((p) => p.slug === managedSlug)
      ? computeCompletion(mockStore().document, await getProfessorContext()).percent
      : null;

  const start = (page - 1) * pageSize;
  return structuredClone({
    items: rows.slice(start, start + pageSize).map((p) => ({
      slug: p.slug,
      fullName: p.fullName,
      faculty: faMessages.Faculty[p.facultyKey],
      department: faMessages.Group[p.groupKey],
      rank: faMessages.Rank[p.rank],
      articles: p.articlesCount,
      active: isActive(p.slug),
      completion: p.slug === managedSlug ? managedCompletion : null,
      canManage: canIn(me, "professor.manage", scopeOf(p)),
    })),
    total: rows.length,
    page,
    pageSize,
    faculties: [...new Set(visible.map((p) => p.facultyKey))].map((id) => ({ id, name: faMessages.Faculty[id] })),
    counts: {
      all: visible.length,
      inactive: visible.filter((p) => !isActive(p.slug)).length,
    },
  });
}

/** قرارداد: PATCH /admin/professors/{slug}/status  body: { active } */
export async function setProfessorActive(me, slug, active) {
  if (!USE_MOCKS) return real();
  const p = professors.find((x) => x.slug === slug);
  if (!p) return { ok: false, code: "not_found", message: "استاد پیدا نشد." };
  if (!canIn(me, "professor.manage", scopeOf(p))) {
    return { ok: false, code: "forbidden", message: "شما اجازه‌ی این کار را ندارید." };
  }

  const store = getProfAdminStore();
  if (active) delete store.inactive[slug];
  else store.inactive[slug] = true;

  logSystemEvent({
    actor: me.displayName,
    text: `استاد «${p.fullName}» را ${active ? "فعال" : "غیرفعال"} کرد`,
    requires: "professor.view",
  });
  return { ok: true };
}