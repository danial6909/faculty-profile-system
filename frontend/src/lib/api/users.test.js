import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { getMockUser } from "./mock/session";
import { assignRole, revokeRole, setUserActive } from "./users";

beforeEach(resetMocks);

const ADMIN_ASSIGN = { userId: "u-editor", roleId: "r-admin", scopeType: "GLOBAL", scopeId: "" };
const ADMIN_KEY = { roleId: "r-admin", scopeKey: "GLOBAL:" };

describe("تخصیص نقش", () => {
  it("فقط کسی که role.manage دارد تخصیص می‌دهد", async () => {
    const res = await assignRole(getMockUser("dean"), ADMIN_ASSIGN);
    expect(res).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("نوع محدوده باید جزو محدوده‌های مجاز نقش باشد", async () => {
    const res = await assignRole(getMockUser("admin"), { userId: "u-editor", roleId: "r-dean", scopeType: "GLOBAL", scopeId: "" });
    expect(res).toMatchObject({ ok: false, code: "validation_error" });
  });

  it("شناسه‌ی دانشکده‌ی ساختگی رد می‌شود", async () => {
    const res = await assignRole(getMockUser("admin"), { userId: "u-editor", roleId: "r-dean", scopeType: "FACULTY", scopeId: "fake" });
    expect(res).toMatchObject({ ok: false, code: "validation_error" });
  });

  it("تخصیص تکراری رد می‌شود", async () => {
    const admin = getMockUser("admin");
    const input = { userId: "u-editor", roleId: "r-dean", scopeType: "FACULTY", scopeId: "electricalEngineering" };
    expect((await assignRole(admin, input)).ok).toBe(true);
    expect(await assignRole(admin, input)).toMatchObject({ ok: false, code: "duplicate" });
  });
});

describe("قاعده‌ی حداقل یک مدیر کل فعال", () => {
  it("تخصیص آخرین مدیر کل برداشته نمی‌شود", async () => {
    const res = await revokeRole(getMockUser("admin"), { userId: "u-admin", ...ADMIN_KEY });
    expect(res).toMatchObject({ ok: false, code: "conflict" });
  });

  it("با وجود مدیر کل دوم، برداشتن مجاز است؛ بعدش دیگر نه", async () => {
    const admin = getMockUser("admin");
    expect((await assignRole(admin, ADMIN_ASSIGN)).ok).toBe(true);
    expect((await revokeRole(admin, { userId: "u-admin", ...ADMIN_KEY })).ok).toBe(true);
    expect(await revokeRole(admin, { userId: "u-editor", ...ADMIN_KEY })).toMatchObject({ ok: false, code: "conflict" });
  });

  it("کاربر حساب خودش را غیرفعال نمی‌کند", async () => {
    const res = await setUserActive(getMockUser("admin"), "u-admin", false);
    expect(res).toMatchObject({ ok: false, code: "conflict" });
  });
});

describe("کاربر غیرفعال", () => {
  it("هیچ دسترسی‌ای ندارد", async () => {
    expect(getMockUser("dean").permissions.length).toBeGreaterThan(0);
    expect((await setUserActive(getMockUser("admin"), "u-dean", false)).ok).toBe(true);
    expect(getMockUser("dean").permissions).toEqual([]);
  });
});