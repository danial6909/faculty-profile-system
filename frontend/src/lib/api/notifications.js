import { listMockUsers } from "./mock/session";
import { getMockContext } from "./mock/draft";
import { canIn } from "@/lib/permissions";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

// Mock: در حافظه‌ی پروسه‌ی سرور (با ری‌استارت پاک می‌شود)
const store = (globalThis.__mockNotifications ??= { seq: 0, items: [] });

export const MOCK_PROFESSOR_USER_ID = "u-prof";

const seqOf = (n) => Number(n.id.slice(1));

// ---- داخلی سرور: از draft.js و review.js صدا زده می‌شود (در بک‌اند واقعی بخشی از همان رویدادهاست) ----
function create(userId, { type, title, body, link }) {
  store.seq += 1;
  store.items.push({
    id: `n${store.seq}`,
    userId,
    type,
    title,
    body: body ?? "",
    link: link ?? null,
    createdAt: new Date().toISOString(),
    readAt: null,
  });
}

// به همه‌ی کاربرانی که permission «تأیید» را در محدوده‌ی این استاد دارند
export function notifyReviewers(payload) {
  if (!USE_MOCKS) return;
  const ctx = getMockContext();
  for (const user of listMockUsers()) {
    if (canIn(user, "profile.approve", { facultyId: ctx.faculty.id, departmentId: ctx.department.id })) {
      create(user.id, payload);
    }
  }
}

export function notifyProfessor(payload) {
  if (USE_MOCKS) create(MOCK_PROFESSOR_USER_ID, payload);
}

/** قرارداد: GET /notifications */
export async function listNotifications(me, { limit = 20 } = {}) {
  if (!USE_MOCKS) return real();
  const mine = store.items.filter((n) => n.userId === me.id).sort((a, b) => seqOf(b) - seqOf(a));
  return structuredClone({
    items: mine.slice(0, limit).map(({ userId, ...rest }) => rest),
    unreadCount: mine.filter((n) => !n.readAt).length,
  });
}

/** قرارداد: POST /notifications/read ← { ids[] } یا { all: true }. فقط اعلان‌های خود کاربر. */
export async function markNotificationsRead(me, { ids, all } = {}) {
  if (!USE_MOCKS) return real();
  const now = new Date().toISOString();
  for (const n of store.items) {
    if (n.userId !== me.id || n.readAt) continue;
    if (all || ids?.includes(n.id)) n.readAt = now;
  }
  return { ok: true };
}

// وقتی چیزی که اعلان به آن اشاره دارد حذف می‌شود (مثلاً مقاله‌ی در انتظار تأیید)، اعلان‌هایش هم پاک می‌شوند
export function retractNotifications(link) {
  if (!USE_MOCKS) return;
  store.items = store.items.filter((n) => n.link !== link);
}

// وقتی درخواستی رسیدگی یا جایگزین شد، اعلان «درخواست جدید» آن برای همه‌ی بازبین‌ها خوانده‌شده می‌شود
export function resolveNotifications(link) {
  if (!USE_MOCKS) return;
  const now = new Date().toISOString();
  for (const n of store.items) if (n.link === link && !n.readAt) n.readAt = now;
}