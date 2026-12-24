import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { getMockUser } from "./mock/session";
import { assignRole, revokeRole } from "./users";
import { deleteRole, duplicateRole, listRoles, saveRole } from "./roles";

beforeEach(resetMocks);

const NEW_ROLE = { name: "ویراستار", description: "", scopeTypes: ["FACULTY"], permissions: ["professor.view"] };

describe("نقش‌ها", () => {
  it("بدون role.manage هیچ نقشی دیده یا ساخته نمی‌شود", async () => {
    const dean = getMockUser("dean");
    expect(await listRoles(dean)).toEqual([]);
    expect(await saveRole(dean, NEW_ROLE)).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("نقش قفل (مدیر کل) هرگز ویرایش نمی‌شود", async () => {
    const res = await saveRole(getMockUser("admin"), { id: "r-admin", ...NEW_ROLE });
    expect(res).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("در نقش سیستمی فقط دسترسی‌ها عوض می‌شود، نه نام و محدوده", async () => {
    const admin = getMockUser("admin");
    const res = await saveRole(admin, {
      id: "r-dean",
      name: "hacked",
      description: "x",
      scopeTypes: ["GLOBAL"],
      permissions: ["profile.approve"],
    });
    expect(res.ok).toBe(true);

    const dean = (await listRoles(admin)).find((r) => r.id === "r-dean");
    expect(dean.name).toBe("مدیر دانشکده");
    expect(dean.scopeTypes).toEqual(["FACULTY"]);
    expect(dean.permissions).toEqual(["profile.approve"]);
  });

  it("دسترسی ناسازگار با محدوده رد می‌شود", async () => {
    const res = await saveRole(getMockUser("admin"), { ...NEW_ROLE, permissions: ["role.manage"] });
    expect(res).toMatchObject({ ok: false, code: "validation_error" });
  });

  it("نام تکراری رد می‌شود", async () => {
    const admin = getMockUser("admin");
    expect((await saveRole(admin, NEW_ROLE)).ok).toBe(true);
    expect(await saveRole(admin, NEW_ROLE)).toMatchObject({ ok: false, code: "duplicate" });
  });

  it("نقش سیستمی حذف نمی‌شود", async () => {
    expect(await deleteRole(getMockUser("admin"), "r-dean")).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("نقش دارای کاربر حذف نمی‌شود، بعد از برداشتن حذف می‌شود", async () => {
    const admin = getMockUser("admin");
    const { item } = await saveRole(admin, NEW_ROLE);
    const assign = { userId: "u-editor", roleId: item.id, scopeType: "FACULTY", scopeId: "computerEngineering" };

    await assignRole(admin, assign);
    expect(await deleteRole(admin, item.id)).toMatchObject({ ok: false, code: "conflict" });

    await revokeRole(admin, { userId: "u-editor", roleId: item.id, scopeKey: "FACULTY:computerEngineering" });
    expect((await deleteRole(admin, item.id)).ok).toBe(true);
  });

  it("کپی نقش سیستمی قابل‌ویرایش و حذف‌پذیر است", async () => {
    const admin = getMockUser("admin");
    const { item } = await duplicateRole(admin, "r-admin");
    expect(item).toMatchObject({ system: false, locked: false });
    expect((await deleteRole(admin, item.id)).ok).toBe(true);
  });
});