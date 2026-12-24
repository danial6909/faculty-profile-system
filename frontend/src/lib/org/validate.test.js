import { describe, expect, it } from "vitest";
import { validateOrgNames } from "./validate";

describe("validateOrgNames", () => {
  it("نام معتبر دوزبانه را می‌پذیرد", () => {
    expect(validateOrgNames({ fa: "دانشکده برق", en: "Faculty of Electrical Eng." })).toEqual({});
  });

  it("فیلد خالی خطا می‌دهد", () => {
    const errors = validateOrgNames({ fa: "", en: "Faculty" });
    expect(errors.fa).toBeDefined();
    expect(errors.en).toBeUndefined();
  });

  it("نام کوتاه‌تر از ۳ نویسه رد می‌شود", () => {
    expect(validateOrgNames({ fa: "ab", en: "Faculty" }).fa).toBeDefined();
  });

  it("نام بلندتر از ۸۰ نویسه رد می‌شود", () => {
    expect(validateOrgNames({ fa: "دانشکده", en: "a".repeat(81) }).en).toBeDefined();
  });

  it("ارقام فارسی به‌تنهایی «حرف فارسی» حساب نمی‌شوند", () => {
    expect(validateOrgNames({ fa: "۱۲۳۴", en: "Faculty" }).fa).toBeDefined();
  });

  it("حرف فارسی در نام انگلیسی رد می‌شود", () => {
    expect(validateOrgNames({ fa: "برق", en: "دانشکده" }).en).toBeDefined();
  });

  it("نام انگلیسی بدون حرف لاتین رد می‌شود", () => {
    expect(validateOrgNames({ fa: "برق", en: "1234" }).en).toBeDefined();
  });
});