import { describe, expect, it } from "vitest";
import { validateRole } from "./validate";

const base = { name: "ویراستار", description: "", scopeTypes: ["FACULTY"], permissions: ["professor.view"] };

describe("validateRole", () => {
  it("نقش معتبر خطا ندارد", () => {
    expect(validateRole(base)).toEqual({});
  });

  it("نقش بدون دسترسی رد می‌شود", () => {
    expect(validateRole({ ...base, permissions: [] }).permissions).toBeDefined();
  });

  it("دسترسی ناسازگار با محدوده رد می‌شود (role.manage فقط سراسری است)", () => {
    expect(validateRole({ ...base, permissions: ["role.manage"] }).permissions).toBeDefined();
  });

  it("دسترسی ناشناخته رد می‌شود", () => {
    expect(validateRole({ ...base, permissions: ["not.a.permission"] }).permissions).toBeDefined();
  });

  it("«خود کاربر» با محدوده‌های دیگر ترکیب نمی‌شود", () => {
    const errors = validateRole({ ...base, scopeTypes: ["SELF", "FACULTY"], permissions: ["publications.manage.own"] });
    expect(errors.scopeTypes).toBeDefined();
  });
});