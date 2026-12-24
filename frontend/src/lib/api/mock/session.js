import { getRoleStore, permissionsOf } from "./roles";
import { getOrgStore } from "./org";
import { PERMISSIONS } from "@/lib/permissions-registry";
import { getUserStore } from "./users";
import { getOverrideStore } from "./overrides";

const BASE = {
  professor: {
    id: "u-prof",
    displayName: "دکتر علیرضا رضایی",
    email: "a-rezaei@example.ac.ir",
    locale: "fa",
    csrfToken: "mock-csrf",
    professorId: "a-rezaei",
  },
  dean: {
    id: "u-dean",
    displayName: "دکتر مریم سلیمانی",
    email: "dean@example.ac.ir",
    locale: "fa",
    csrfToken: "mock-csrf",
    professorId: null,
  },
  admin: {
    id: "u-admin",
    displayName: "مدیر سامانه",
    email: "admin@example.ac.ir",
    locale: "fa",
    csrfToken: "mock-csrf",
    professorId: null,
  },
};

// نام محدوده برای نمایش (مثلاً «دانشکده مهندسی کامپیوتر»)
function withName(scope) {
  if (scope.type !== "FACULTY") return scope;
  const faculty = getOrgStore().faculties.find((f) => f.id === scope.id);
  return { ...scope, name: faculty?.name.fa ?? scope.id };
}

// دسترسی کاربر = برای هر تخصیص: permissionهای نقش، به‌شرط آنکه با نوع محدوده بخوانند
function build(user) {
  // کاربر غیرفعال هیچ دسترسی‌ای ندارد
  const record = getUserStore().users.find((u) => u.id === user.id);
  if (record && !record.active) return { ...user, roles: [], permissions: [] };

  const { roles, assignments } = getRoleStore();
  const mine = assignments.filter((a) => a.userId === user.id);

  const permissions = [];
  const userRoles = [];
  for (const a of mine) {
    const role = roles.find((r) => r.id === a.roleId);
    if (!role) continue;
    const scope = withName(a.scope);
    userRoles.push({ id: role.id, name: role.name, scope });
    for (const code of permissionsOf(role)) {
      if (!PERMISSIONS[code]?.scopeTypes.includes(a.scope.type)) continue; // دفاع دوم
      permissions.push({ code, scope });
    }
  }
    // استثناهای فردی: سلب بر اعطا غالب است. فقط permissionهای delegable قابل اعطا هستند
  const overrides = (user.professorId && getOverrideStore().byProfessor[user.professorId]) || {};
  const final = permissions.filter((p) => overrides[p.code] !== "deny");
  for (const [code, effect] of Object.entries(overrides)) {
    if (effect === "grant" && PERMISSIONS[code]?.delegable && !final.some((p) => p.code === code)) {
      final.push({ code, scope: { type: "SELF" } });
    }
  }
  return { ...user, roles: userRoles, permissions: final };
}

export function getMockUser(key) {
  return build(BASE[key] ?? BASE.professor); // پیش‌فرض: استاد
}
export function listMockUsers() {
  return Object.values(BASE).map(build);
}
