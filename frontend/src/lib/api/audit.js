import { getMockContext } from "./mock/draft";
import { canIn } from "@/lib/permissions";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

// Mock: در حافظه‌ی پروسه‌ی سرور (قرارداد: audit_events، فقط‌افزودنی)
const store = (globalThis.__mockAudit ??= { seq: 0, items: [] });

function push(event) {
  if (!USE_MOCKS) return;
  store.seq += 1;
  store.items.push({ id: `e${store.seq}`, at: new Date().toISOString(), ...event });
}

// رویداد مربوط به پروفایل یک استاد: خودش و مدیرانِ محدوده‌ی دانشکده‌ی او می‌بینند
export function logProfessorEvent({ actor, text }) {
  const ctx = getMockContext();
  push({ actor, text, professorId: ctx.slug, facultyId: ctx.faculty.id, requires: "professor.view" });
}

// رویداد سراسری (تنظیمات): فقط کسی که این permission را در محدوده‌ی سراسری دارد
export function logSystemEvent({ actor, text, requires = "settings.manage" }) {
  push({ actor, text, professorId: null, facultyId: null, requires });
}

/** قرارداد: GET /dashboard/activity ← فقط رویدادهای محدوده‌ی خود کاربر */
export async function listActivity(me, { limit = 8 } = {}) {
  if (!USE_MOCKS) throw new Error("API واقعی هنوز وصل نشده است.");
  return store.items
    .filter(
      (e) =>
        (e.professorId && me.professorId === e.professorId) ||
        canIn(me, e.requires, { facultyId: e.facultyId ?? undefined }),
    )
    .slice(-limit)
    .reverse()
    .map(({ id, at, actor, text }) => ({ id, at, actor, text }));
}