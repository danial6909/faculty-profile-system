import { getRoleStore, permissionsOf } from "./mock/roles";
import { logSystemEvent } from "./audit";
import { can } from "@/lib/permissions";
import { normalizeText } from "@/lib/text";
import { validateRole } from "@/lib/roles/validate";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

const DENIED = { ok: false, code: "forbidden", message: "شما اجازه‌ی این کار را ندارید." };
const LOCKED = { ok: false, code: "forbidden", message: "این نقش قفل است و تغییر نمی‌کند." };

const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
const list = (v) => (Array.isArray(v) ? [...new Set(v.map(String))] : []);
const fa = new Intl.NumberFormat("fa-IR");

const guard = (me) => (me && can(me, "role.manage") ? null : DENIED);
const countUsers = (roleId) => getRoleStore().assignments.filter((a) => a.roleId === roleId).length;

const present = (r) => ({
  id: r.id,
  name: r.name,
  description: r.description,
  system: r.system,
  locked: r.locked,
  scopeTypes: r.scopeTypes,
  permissions: permissionsOf(r),
  userCount: countUsers(r.id),
});

const nameTaken = (name, ignoreId) =>
  getRoleStore().roles.some((r) => r.id !== ignoreId && normalizeText(r.name) === normalizeText(name));

/** قرارداد: GET /roles */
export async function listRoles(me) {
  if (!USE_MOCKS) return real();
  if (guard(me)) return [];
  return structuredClone(getRoleStore().roles.map(present));
}

/** قرارداد: POST /roles | PATCH /roles/{id}. نقش قفل هرگز؛ نقش سیستمی فقط دسترسی‌هایش */
export async function saveRole(me, { id, name, description, permissions, scopeTypes }) {
  if (!USE_MOCKS) return real();
  const denied = guard(me);
  if (denied) return denied;

  const store = getRoleStore();
  const existing = id ? store.roles.find((r) => r.id === id) : null;
  if (id && !existing) return { ok: false, code: "not_found", message: "نقش پیدا نشد." };
  if (existing?.locked) return LOCKED;

  // در نقش سیستمی نام و محدوده از سرور می‌آید، هرچه کلاینت بفرستد
  const input = {
    name: existing?.system ? existing.name : clean(name),
    description: existing?.system ? existing.description : clean(description),
    scopeTypes: existing?.system ? existing.scopeTypes : list(scopeTypes),
    permissions: list(permissions),
  };

  const errors = validateRole(input);
  if (Object.keys(errors).length > 0) return { ok: false, code: "validation_error", errors };
  if (nameTaken(input.name, id)) {
    return { ok: false, code: "duplicate", errors: { name: "نقشی با این نام وجود دارد." } };
  }

  if (existing) {
    const before = permissionsOf(existing);
    const added = input.permissions.filter((c) => !before.includes(c)).length;
    const removed = before.filter((c) => !input.permissions.includes(c)).length;
    Object.assign(existing, input);
    logSystemEvent({
      actor: me.displayName,
      text: `نقش «${existing.name}» را ویرایش کرد (${fa.format(added)} افزوده، ${fa.format(removed)} حذف)`,
      requires: "role.manage",
    });
    return { ok: true, item: structuredClone(present(existing)) };
  }

  store.seq += 1;
  const item = { id: `role_${store.seq}`, system: false, locked: false, ...input };
  store.roles.push(item);
  logSystemEvent({ actor: me.displayName, text: `نقش «${item.name}» را ایجاد کرد`, requires: "role.manage" });
  return { ok: true, item: structuredClone(present(item)) };
}

/** قرارداد: POST /roles/{id}/duplicate ← نسخه‌ی قابل‌ویرایش از هر نقش */
export async function duplicateRole(me, id) {
  if (!USE_MOCKS) return real();
  const denied = guard(me);
  if (denied) return denied;

  const store = getRoleStore();
  const source = store.roles.find((r) => r.id === id);
  if (!source) return { ok: false, code: "not_found", message: "نقش پیدا نشد." };

  let name = `${source.name} (کپی)`;
  for (let n = 2; nameTaken(name); n += 1) name = `${source.name} (کپی ${fa.format(n)})`;

  store.seq += 1;
  const item = {
    id: `role_${store.seq}`,
    name,
    description: source.description,
    system: false,
    locked: false,
    scopeTypes: [...source.scopeTypes],
    permissions: [...permissionsOf(source)],
  };
  store.roles.push(item);
  logSystemEvent({ actor: me.displayName, text: `از نقش «${source.name}» کپی گرفت`, requires: "role.manage" });
  return { ok: true, item: structuredClone(present(item)) };
}

/** قرارداد: DELETE /roles/{id} ← 409 اگر کاربر دارد */
export async function deleteRole(me, id) {
  if (!USE_MOCKS) return real();
  const denied = guard(me);
  if (denied) return denied;

  const store = getRoleStore();
  const role = store.roles.find((r) => r.id === id);
  if (!role) return { ok: false, code: "not_found", message: "نقش پیدا نشد." };
  if (role.system) return { ok: false, code: "forbidden", message: "نقش‌های سیستمی حذف نمی‌شوند." };

  const users = countUsers(id);
  if (users > 0) {
    return { ok: false, code: "conflict", message: `این نقش به ${fa.format(users)} کاربر داده شده است. ابتدا آن‌ها را به نقش دیگری ببرید.` };
  }
  store.roles = store.roles.filter((r) => r.id !== id);
  logSystemEvent({ actor: me.displayName, text: `نقش «${role.name}» را حذف کرد`, requires: "role.manage" });
  return { ok: true };
}