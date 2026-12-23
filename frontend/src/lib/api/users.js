import { getRoleStore } from "./mock/roles";
import { getUserStore } from "./mock/users";
import { getOrgStore } from "./mock/org";
import { logSystemEvent } from "./audit";
import { can } from "@/lib/permissions";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

const DENIED = { ok: false, code: "forbidden", message: "شما اجازه‌ی این کار را ندارید." };
const LAST_ADMIN = { ok: false, code: "conflict", message: "سیستم باید همیشه حداقل یک مدیر کل فعال داشته باشد." };

const guard = (me) => (me && can(me, "role.manage") ? null : DENIED);
const keyOf = (scope) => `${scope.type}:${scope.id ?? ""}`;

function scopeLabel(scope) {
  const org = getOrgStore();
  if (scope.type === "GLOBAL") return "سراسری";
  if (scope.type === "SELF") return "خود کاربر";
  if (scope.type === "FACULTY") return org.faculties.find((f) => f.id === scope.id)?.name.fa ?? scope.id;
  return org.departments.find((d) => d.id === scope.id)?.name.fa ?? scope.id;
}

// ورودی کلاینت را باور نمی‌کنیم: نوع محدوده باید مجاز و شناسه واقعی باشد
function buildScope(role, type, id) {
  if (!role.scopeTypes.includes(type)) return null;
  if (type === "GLOBAL" || type === "SELF") return { type };
  const org = getOrgStore();
  if (type === "FACULTY") return org.faculties.some((f) => f.id === id) ? { type, id } : null;
  if (type === "DEPARTMENT") return org.departments.some((d) => d.id === id) ? { type, id } : null;
  return null;
}

// تخصیص «مدیر کل» = نقش قفل‌شده با محدوده‌ی سراسری
const isAdminAssignment = (a, roles) => roles.find((r) => r.id === a.roleId)?.locked && a.scope.type === "GLOBAL";

// چند مدیر کل فعال می‌ماند اگر این تخصیص یا این کاربر کنار برود؟
function adminsLeft({ assignment, userId }) {
  const { roles, assignments } = getRoleStore();
  const { users } = getUserStore();
  const holders = new Set(
    assignments.filter((a) => a !== assignment && isAdminAssignment(a, roles)).map((a) => a.userId),
  );
  if (userId) holders.delete(userId);
  return [...holders].filter((id) => users.find((u) => u.id === id)?.active).length;
}

/** قرارداد: GET /users ← کاربران با تخصیص‌ها + گزینه‌های فرم */
export async function listUsers(me) {
  if (!USE_MOCKS) return real();
  if (guard(me)) return null;

  const { roles, assignments } = getRoleStore();
  const { users } = getUserStore();
  const org = getOrgStore();

  return structuredClone({
    users: users.map((u) => ({
      ...u,
      isSelf: u.id === me.id,
      assignments: assignments
        .filter((a) => a.userId === u.id)
        .map((a) => ({
          roleId: a.roleId,
          roleName: roles.find((r) => r.id === a.roleId)?.name ?? "—",
          scopeKey: keyOf(a.scope),
          scopeLabel: scopeLabel(a.scope),
        })),
    })),
    roles: roles.map((r) => ({ id: r.id, name: r.name, scopeTypes: r.scopeTypes })),
    faculties: org.faculties.map((f) => ({ id: f.id, name: f.name.fa })),
    departments: org.departments.map((d) => ({
      id: d.id,
      name: d.name.fa,
      faculty: org.faculties.find((f) => f.id === d.facultyId)?.name.fa ?? "",
    })),
  });
}

/** قرارداد: POST /users/{id}/assignments  body: { roleId, scope } */
export async function assignRole(me, { userId, roleId, scopeType, scopeId }) {
  if (!USE_MOCKS) return real();
  const denied = guard(me);
  if (denied) return denied;

  const user = getUserStore().users.find((u) => u.id === userId);
  const { roles, assignments } = getRoleStore();
  const role = roles.find((r) => r.id === roleId);
  if (!user || !role) return { ok: false, code: "not_found", message: "کاربر یا نقش پیدا نشد." };

  const scope = buildScope(role, String(scopeType), String(scopeId ?? ""));
  if (!scope) return { ok: false, code: "validation_error", message: "محدوده برای این نقش معتبر نیست." };

  if (assignments.some((a) => a.userId === userId && a.roleId === roleId && keyOf(a.scope) === keyOf(scope))) {
    return { ok: false, code: "duplicate", message: "این نقش با همین محدوده قبلاً داده شده است." };
  }
  assignments.push({ userId, roleId, scope });
  logSystemEvent({
    actor: me.displayName,
    text: `نقش «${role.name}» (${scopeLabel(scope)}) را به «${user.displayName}» داد`,
    requires: "role.manage",
  });
  return { ok: true };
}

/** قرارداد: DELETE /users/{id}/assignments  body: { roleId, scopeKey } */
export async function revokeRole(me, { userId, roleId, scopeKey }) {
  if (!USE_MOCKS) return real();
  const denied = guard(me);
  if (denied) return denied;

  const { roles, assignments } = getRoleStore();
  const target = assignments.find((a) => a.userId === userId && a.roleId === roleId && keyOf(a.scope) === scopeKey);
  if (!target) return { ok: false, code: "not_found", message: "این تخصیص پیدا نشد." };

  if (isAdminAssignment(target, roles) && adminsLeft({ assignment: target }) === 0) return LAST_ADMIN;

  const store = getRoleStore();
  store.assignments = assignments.filter((a) => a !== target);
  const user = getUserStore().users.find((u) => u.id === userId);
  const role = roles.find((r) => r.id === roleId);
  logSystemEvent({
    actor: me.displayName,
    text: `نقش «${role?.name}» را از «${user?.displayName}» گرفت`,
    requires: "role.manage",
  });
  return { ok: true };
}

/** قرارداد: PATCH /users/{id}/status  body: { active } */
export async function setUserActive(me, userId, active) {
  if (!USE_MOCKS) return real();
  const denied = guard(me);
  if (denied) return denied;

  const user = getUserStore().users.find((u) => u.id === userId);
  if (!user) return { ok: false, code: "not_found", message: "کاربر پیدا نشد." };

  if (!active) {
    if (user.id === me.id) return { ok: false, code: "conflict", message: "نمی‌توانید حساب خودتان را غیرفعال کنید." };
    const { roles, assignments } = getRoleStore();
    const isAdmin = assignments.some((a) => a.userId === userId && isAdminAssignment(a, roles));
    if (isAdmin && adminsLeft({ userId }) === 0) return LAST_ADMIN;
  }

  user.active = Boolean(active);
  logSystemEvent({
    actor: me.displayName,
    text: `حساب «${user.displayName}» را ${active ? "فعال" : "غیرفعال"} کرد`,
    requires: "role.manage",
  });
  return { ok: true };
}