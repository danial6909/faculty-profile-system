import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { getMockUser } from "./mock/session";
import { acceptInvitation, createInvitation, listInvitations, lookupInvitation, revokeInvitation } from "./invitations";

beforeEach(resetMocks);

const INVITE = {
  fullNameFa: "دکتر آزمایشی",
  fullNameEn: "Dr Test",
  email: "Test@Example.com",
  facultyId: "computerEngineering",
  departmentId: "aiRobotics",
};
const PASSWORD = { password: "correct-horse-9", confirm: "correct-horse-9" };

describe("دعوت‌نامه", () => {
  it("توکن خام فقط هنگام ساخت برمی‌گردد و در فهرست هرگز نیست", async () => {
    const admin = getMockUser("admin");
    const { token } = await createInvitation(admin, INVITE);
    expect(token.length).toBeGreaterThanOrEqual(40);

    const listed = JSON.stringify(await listInvitations(admin));
    expect(listed).not.toContain(token);
    expect(listed).not.toContain("tokenHash");
  });

  it("با توکن درست پذیرفته می‌شود و یک‌بارمصرف است", async () => {
    const admin = getMockUser("admin");
    const { token } = await createInvitation(admin, INVITE);

    expect(await lookupInvitation(token)).toMatchObject({ email: "test@example.com" });
    expect(await acceptInvitation(token, { password: "short", confirm: "short" })).toMatchObject({ ok: false, code: "validation_error" });
    expect((await acceptInvitation(token, PASSWORD)).ok).toBe(true);

    expect(await lookupInvitation(token)).toBeNull();
    expect(await acceptInvitation(token, PASSWORD)).toMatchObject({ ok: false, code: "invalid" });
  });

  it("توکن ساختگی و دعوت لغوشده هر دو null می‌دهند", async () => {
    const admin = getMockUser("admin");
    expect(await lookupInvitation("abc")).toBeNull();

    const { token, item } = await createInvitation(admin, INVITE);
    expect((await revokeInvitation(admin, item.id)).ok).toBe(true);
    expect(await lookupInvitation(token)).toBeNull();
  });

  it("دعوت دوم برای همان ایمیل (در انتظار) رد می‌شود", async () => {
    const admin = getMockUser("admin");
    await createInvitation(admin, INVITE);
    expect(await createInvitation(admin, INVITE)).toMatchObject({ ok: false, code: "duplicate" });
  });

  it("گروهِ نامرتبط با دانشکده رد می‌شود", async () => {
    const res = await createInvitation(getMockUser("admin"), { ...INVITE, departmentId: "fluidDynamics" });
    expect(res).toMatchObject({ ok: false, code: "validation_error" });
  });

  it("مدیر دانشکده فقط در دانشکده‌ی خودش دعوت می‌فرستد", async () => {
    const dean = getMockUser("dean");
    expect((await createInvitation(dean, INVITE)).ok).toBe(true);

    const other = { ...INVITE, email: "other@example.com", facultyId: "electricalEngineering", departmentId: "fluidDynamics" };
    expect(await createInvitation(dean, other)).toMatchObject({ ok: false, code: "forbidden" });
  });

  it("دعوت‌های دانشکده‌ی دیگر در فهرست مدیر دانشکده نیست", async () => {
    const admin = getMockUser("admin");
    await createInvitation(admin, { ...INVITE, email: "e@example.com", facultyId: "electricalEngineering", departmentId: "fluidDynamics" });
    expect(await listInvitations(getMockUser("dean"))).toEqual([]);
  });
});