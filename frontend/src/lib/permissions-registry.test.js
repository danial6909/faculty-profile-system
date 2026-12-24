import { describe, expect, it } from "vitest";
import { PERMISSIONS, PERMISSION_GROUPS, SCOPE_TYPES } from "./permissions-registry";
import { getRoleStore, permissionsOf } from "@/lib/api/mock/roles";
import { resetMocks } from "@/test/helpers";

describe("فهرست مرکزی permissionها", () => {
  const groups = PERMISSION_GROUPS.map((g) => g.id);

  it.each(Object.entries(PERMISSIONS))("%s تعریف کامل و معتبر دارد", (_code, p) => {
    expect(p.label).toBeTruthy();
    expect(groups).toContain(p.group);
    expect(p.scopeTypes.length).toBeGreaterThan(0);
    expect(p.scopeTypes.every((s) => SCOPE_TYPES.includes(s))).toBe(true);
  });

  it("همه‌ی نقش‌های اولیه فقط از permissionهای موجود استفاده می‌کنند", () => {
    resetMocks();
    for (const role of getRoleStore().roles) {
      for (const code of permissionsOf(role)) expect(PERMISSIONS[code], `${role.id}: ${code}`).toBeDefined();
    }
  });
});