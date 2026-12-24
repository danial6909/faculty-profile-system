

import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { getMockUser } from "./mock/session";
import { deleteDepartment, deleteFaculty, listOrganization, saveDepartment, saveFaculty } from "./org";

beforeEach(resetMocks);

const FACULTY = { fa: "دانشکده آزمایشی", en: "Test Faculty" };
const DEPT = { fa: "گروه آزمایشی", en: "Test Department" };

describe("دانشکده‌ها", () => {
  it("مدیر دانشکده نمی‌تواند دانشکده بسازد", async () => {
    expect(await saveFaculty(getMockUser("dean"), FACULTY)).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("استاد نمی‌تواند دانشکده بسازد", async () => {
    expect(await saveFaculty(getMockUser("professor"), FACULTY)).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("مدیر کل می‌سازد و نام تکراری رد می‌شود", async () => {
    const admin = getMockUser("admin");
    expect((await saveFaculty(admin, FACULTY)).ok).toBe(true);
    expect(await saveFaculty(admin, FACULTY)).toMatchObject({ ok: false, code: "duplicate" });
  });

  it("نام نامعتبر با validation_error رد می‌شود", async () => {
    const res = await saveFaculty(getMockUser("admin"), { fa: "", en: "Faculty" });
    expect(res).toMatchObject({ ok: false, code: "validation_error" });
    expect(res.errors.fa).toBeDefined();
  });

  it("دانشکده‌ی دارای گروه حذف نمی‌شود (409)", async () => {
    expect(await deleteFaculty(getMockUser("admin"), "computerEngineering")).toMatchObject({ ok: false, code: "conflict" });
  });

  it("دانشکده‌ی خالی حذف می‌شود", async () => {
    const admin = getMockUser("admin");
    const { item } = await saveFaculty(admin, FACULTY);
    expect((await deleteFaculty(admin, item.id)).ok).toBe(true);
  });
});

describe("گروه‌ها: محدوده‌ی دانشکده‌ی والد", () => {
  it("مدیر دانشکده در دانشکده‌ی خودش گروه می‌سازد", async () => {
    const res = await saveDepartment(getMockUser("dean"), { facultyId: "computerEngineering", ...DEPT });
    expect(res.ok).toBe(true);
  });

  it("مدیر دانشکده در دانشکده‌ی دیگر نمی‌سازد", async () => {
    const res = await saveDepartment(getMockUser("dean"), { facultyId: "electricalEngineering", ...DEPT });
    expect(res).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("مدیر دانشکده گروه دانشکده‌ی دیگر را ویرایش نمی‌کند", async () => {
    const res = await saveDepartment(getMockUser("dean"), { id: "fluidDynamics", ...DEPT });
    expect(res).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("استاد گروه نمی‌سازد", async () => {
    const res = await saveDepartment(getMockUser("professor"), { facultyId: "computerEngineering", ...DEPT });
    expect(res).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("گروه دارای استاد حذف نمی‌شود، گروه تازه حذف می‌شود", async () => {
    const dean = getMockUser("dean");
    expect(await deleteDepartment(dean, "aiRobotics")).toMatchObject({ ok: false, code: "conflict" });

    const { item } = await saveDepartment(dean, { facultyId: "computerEngineering", ...DEPT });
    expect((await deleteDepartment(dean, item.id)).ok).toBe(true);
  });
});

describe("فهرست سازمان", () => {
  it("مدیر دانشکده فقط دانشکده‌ی خودش را می‌بیند", async () => {
    const data = await listOrganization(getMockUser("dean"));
    expect(data.faculties.map((f) => f.id)).toEqual(["computerEngineering"]);
    expect(data.canCreateFaculty).toBe(false);
  });
});