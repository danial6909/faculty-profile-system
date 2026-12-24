import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { getMockUser } from "./mock/session";
import { getProfessorAccess, setProfessorPermission } from "./access";

beforeEach(resetMocks);

const toggle = (me, code, enabled, slug = "a-rezaei") => setProfessorPermission(me, { slug, code, enabled });
const has = (user, code) => user.permissions.some((p) => p.code === code);

describe("استثنای فردی", () => {
  it("سلب، دسترسی را از کاربر می‌گیرد و برگرداندنش استثنا را پاک می‌کند", async () => {
    const admin = getMockUser("admin");
    expect(has(getMockUser("professor"), "publications.manage.own")).toBe(true);

    expect((await toggle(admin, "publications.manage.own", false)).ok).toBe(true);
    expect(has(getMockUser("professor"), "publications.manage.own")).toBe(false);

    const during = await getProfessorAccess(admin, "a-rezaei");
    expect(during.items.find((i) => i.code === "publications.manage.own")).toMatchObject({ enabled: false, isException: true });

    await toggle(admin, "publications.manage.own", true);
    expect(has(getMockUser("professor"), "publications.manage.own")).toBe(true);
    const after = await getProfessorAccess(admin, "a-rezaei");
    expect(after.items.find((i) => i.code === "publications.manage.own").isException).toBe(false);
  });

  it("سلب یک بخش بقیه‌ی بخش‌ها را تغییر نمی‌دهد", async () => {
    await toggle(getMockUser("admin"), "profile.contact.edit", false);
    const prof = getMockUser("professor");
    expect(has(prof, "profile.contact.edit")).toBe(false);
    expect(has(prof, "profile.identity.edit")).toBe(true);
  });
});

describe("محدوده‌ی مدیر دانشکده", () => {
  it("استاد دانشکده‌ی خودش را مدیریت می‌کند", async () => {
    expect((await toggle(getMockUser("dean"), "profile.contact.edit", false)).ok).toBe(true);
  });

  it("به استاد دانشکده‌ی دیگر دسترسی ندارد", async () => {
    const dean = getMockUser("dean");
    expect(await getProfessorAccess(dean, "m-abbasi")).toBeNull();
    expect(await toggle(dean, "profile.contact.edit", false, "m-abbasi")).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("دسترسی غیرقابل‌واگذاری (role.manage) را نمی‌تواند بدهد", async () => {
    expect(await toggle(getMockUser("dean"), "role.manage", true)).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("استاد برای خودش یا دیگری استثنا نمی‌گذارد", async () => {
    expect(await toggle(getMockUser("professor"), "publications.manage.own", true)).toMatchObject({ ok: false, code: "forbidden" });
  });
});