import { PERMISSION_CODES } from "@/lib/permissions-registry";

// با بک‌اند: جدول‌های roles، role_permissions و role_assignments
export function getRoleStore() {
  return (globalThis.__mockRoles ??= {
    seq: 0,
    roles: [
      {
        id: "r-prof",
        name: "استاد",
        description:
          "دسترسی‌های پایه‌ی هر عضو هیئت علمی به پروفایل و مقالات خودش.",
        system: true,
        locked: false,
        scopeTypes: ["SELF"],
                permissions: ["profile.identity.edit", "profile.contact.edit", "profile.content.edit", "publications.manage.own"],
      },
      {
        id: "r-dean",
        name: "مدیر دانشکده",
        description:
          "بازبینی تغییرات و مدیریت اساتید و گروه‌های دانشکده‌ی خود.",
        system: true,
        locked: false,
        scopeTypes: ["FACULTY"],
        permissions: [
          "profile.approve",
          "professor.view",
          "professor.manage",
          "structure.department.manage",
        ],
      },
      {
        id: "r-admin",
        name: "مدیر کل سامانه",
        description:
          "دسترسی کامل. این نقش قفل است تا هیچ‌وقت سیستم بی‌مدیر نشود.",
        system: true,
        locked: true,
        scopeTypes: ["GLOBAL"],
        permissions: null, // محاسبه می‌شود: همه‌ی permissionهای فهرست
      },
    ],
    // کاربر + نقش + محدوده
    assignments: [
      { userId: "u-prof", roleId: "r-prof", scope: { type: "SELF" } },
      {
        userId: "u-dean",
        roleId: "r-dean",
        scope: { type: "FACULTY", id: "computerEngineering" },
      },
      { userId: "u-admin", roleId: "r-admin", scope: { type: "GLOBAL" } },
      {
        userId: "u-dean2",
        roleId: "r-dean",
        scope: { type: "FACULTY", id: "electricalEngineering" },
      },
    ],
  });
}

export const permissionsOf = (role) =>
  role.locked ? PERMISSION_CODES : role.permissions;
