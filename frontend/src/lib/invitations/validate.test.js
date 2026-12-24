import { describe, expect, it } from "vitest";
import { validateInvite, validatePassword } from "./validate";

const valid = {
  fullNameFa: "دکتر تست",
  fullNameEn: "Dr Test",
  email: "test@example.com",
  facultyId: "computerEngineering",
  departmentId: "aiRobotics",
};

describe("validateInvite", () => {
  it("ورودی درست خطا ندارد", () => {
    expect(validateInvite(valid)).toEqual({});
  });

  it.each(["abc", "a@b", "a b@c.com", ""])("ایمیل نامعتبر «%s» رد می‌شود", (email) => {
    expect(validateInvite({ ...valid, email }).email).toBeDefined();
  });

  it("دانشکده و گروه الزامی‌اند", () => {
    const errors = validateInvite({ ...valid, facultyId: "", departmentId: "" });
    expect(errors.facultyId).toBeDefined();
    expect(errors.departmentId).toBeDefined();
  });
});

describe("validatePassword", () => {
  it("رمز درست قبول می‌شود", () => {
    expect(validatePassword({ password: "correct-horse-9", confirm: "correct-horse-9" })).toEqual({});
  });

  it("رمز کوتاه رد می‌شود", () => {
    expect(validatePassword({ password: "abc123", confirm: "abc123" }).password).toBeDefined();
  });

  it("رمز بدون عدد رد می‌شود", () => {
    expect(validatePassword({ password: "onlyletterspassword", confirm: "onlyletterspassword" }).password).toBeDefined();
  });

  it("تکرار نابرابر رد می‌شود", () => {
    expect(validatePassword({ password: "correct-horse-9", confirm: "different-pass-1" }).confirm).toBeDefined();
  });
});