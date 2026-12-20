import { createHash, randomBytes } from "node:crypto";
import { getOrgStore } from "./mock/org";
import { getInviteStore } from "./mock/invitations";
import { logSystemEvent } from "./audit";
import { canIn } from "@/lib/permissions";
import { validateInvite, validatePassword } from "@/lib/invitations/validate";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

const TTL_MS = 7 * 24 * 60 * 60 * 1000;
const DENIED = { ok: false, code: "forbidden", message: "شما اجازه‌ی این کار را ندارید." };

const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
const hashToken = (token) => createHash("sha256").update(token).digest("hex");
const scopeOf = (i) => ({ facultyId: i.facultyId, departmentId: i.departmentId });

function statusOf(inv) {
  if (inv.acceptedAt) return "accepted";
  if (inv.revokedAt) return "revoked";
  if (Date.parse(inv.expiresAt) < Date.now()) return "expired";
  return "pending";
}

/** دانشکده‌ها و گروه‌هایی که این مدیر حق دعوت در آن‌ها را دارد (برای فرم) */
export async function getInviteOptions(me) {
  if (!USE_MOCKS) return real();
  const { faculties, departments } = getOrgStore();
  return structuredClone(
    faculties
      .filter((f) => canIn(me, "professor.manage", { facultyId: f.id }))
      .map((f) => ({
        id: f.id,
        name: f.name.fa,
        departments: departments.filter((d) => d.facultyId === f.id).map((d) => ({ id: d.id, name: d.name.fa })),
      })),
  );
}

/** قرارداد: GET /admin/invitations ← فقط دعوت‌های داخل محدوده‌ی مدیر (هرگز token_hash نمی‌دهد) */
export async function listInvitations(me) {
  if (!USE_MOCKS) return real();
  const { faculties, departments } = getOrgStore();
  return structuredClone(
    getInviteStore()
      .items.filter((i) => canIn(me, "professor.manage", scopeOf(i)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((i) => ({
        id: i.id,
        fullName: i.fullNameFa,
        email: i.email,
        faculty: faculties.find((f) => f.id === i.facultyId)?.name.fa ?? "—",
        department: departments.find((d) => d.id === i.departmentId)?.name.fa ?? "—",
        status: statusOf(i),
        createdAt: i.createdAt,
        expiresAt: i.expiresAt,
      })),
  );
}

/** قرارداد: POST /admin/invitations ← توکن خام فقط همین یک بار برگردانده می‌شود */
export async function createInvitation(me, values) {
  if (!USE_MOCKS) return real();

  const data = {
    fullNameFa: clean(values.fullNameFa),
    fullNameEn: clean(values.fullNameEn),
    email: clean(values.email).toLowerCase(),
    facultyId: clean(values.facultyId),
    departmentId: clean(values.departmentId),
  };
  const errors = validateInvite(data);
  if (Object.keys(errors).length > 0) return { ok: false, code: "validation_error", errors };

  // گروه باید واقعاً زیرمجموعه‌ی همان دانشکده باشد (ورودی فرم را باور نمی‌کنیم)
  const { departments } = getOrgStore();
  const dep = departments.find((d) => d.id === data.departmentId && d.facultyId === data.facultyId);
  if (!dep) return { ok: false, code: "validation_error", errors: { departmentId: "گروه با دانشکده هم‌خوان نیست." } };

  if (!canIn(me, "professor.manage", scopeOf(data))) return DENIED;

  const store = getInviteStore();
  if (store.items.some((i) => i.email === data.email && statusOf(i) === "pending")) {
    return { ok: false, code: "duplicate", errors: { email: "برای این ایمیل یک دعوت در انتظار وجود دارد." } };
  }

  const token = randomBytes(32).toString("base64url");
  store.seq += 1;
  const now = new Date();
  const item = {
    id: `inv_${store.seq}`,
    ...data,
    tokenHash: hashToken(token),
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + TTL_MS).toISOString(),
    acceptedAt: null,
    revokedAt: null,
  };
  store.items.push(item);

  logSystemEvent({
    actor: me.displayName,
    text: `برای «${data.fullNameFa}» دعوت‌نامه ارسال کرد`,
    requires: "professor.view",
  });
  return { ok: true, token, item: { id: item.id, email: item.email } };
}

/** قرارداد: POST /admin/invitations/{id}/revoke */
export async function revokeInvitation(me, id) {
  if (!USE_MOCKS) return real();
  const inv = getInviteStore().items.find((i) => i.id === id);
  if (!inv) return { ok: false, code: "not_found", message: "دعوت پیدا نشد." };
  if (!canIn(me, "professor.manage", scopeOf(inv))) return DENIED;
  if (statusOf(inv) !== "pending") return { ok: false, code: "conflict", message: "فقط دعوت در انتظار قابل لغو است." };

  inv.revokedAt = new Date().toISOString();
  logSystemEvent({ actor: me.displayName, text: `دعوت «${inv.fullNameFa}» را لغو کرد`, requires: "professor.view" });
  return { ok: true };
}

// ---------- عمومی (بدون ورود): فقط با توکن ----------

function findPending(token) {
  const hash = hashToken(String(token ?? ""));
  const inv = getInviteStore().items.find((i) => i.tokenHash === hash);
  return inv && statusOf(inv) === "pending" ? inv : null;
}

/** قرارداد: GET /invitations/{token}. همه‌ی حالت‌های نامعتبر یک جواب (null) می‌دهند */
export async function lookupInvitation(token) {
  if (!USE_MOCKS) return real();
  const inv = findPending(token);
  if (!inv) return null;
  const faculty = getOrgStore().faculties.find((f) => f.id === inv.facultyId);
  return { fullName: inv.fullNameFa, email: inv.email, faculty: faculty?.name.fa ?? "" };
}

/** قرارداد: POST /invitations/{token}/accept  body: { password } */
export async function acceptInvitation(token, { password, confirm }) {
  if (!USE_MOCKS) return real();
  const errors = validatePassword({ password, confirm });
  if (Object.keys(errors).length > 0) return { ok: false, code: "validation_error", errors };

  const inv = findPending(token);
  if (!inv) return { ok: false, code: "invalid", message: "این لینک معتبر نیست یا منقضی شده است." };

  // Mock: حساب ساخته نمی‌شود و رمز ذخیره نمی‌شود. بک‌اند واقعی رمز را هش می‌کند و کاربر می‌سازد.
  inv.acceptedAt = new Date().toISOString();
  return { ok: true };
}