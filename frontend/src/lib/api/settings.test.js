import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { getApprovalPolicy, getLanguagePolicy, saveApprovalPolicy, saveLanguagePolicy } from "./settings";

beforeEach(resetMocks);

describe("سیاست زبان", () => {
  it("پیش‌فرض: فارسی الزامی", async () => {
    expect((await getLanguagePolicy()).requiredForPublish).toEqual(["fa"]);
  });

  it("فارسی و انگلیسی هر دو را می‌پذیرد", async () => {
    await saveLanguagePolicy({ requiredForPublish: ["fa", "en"] });
    expect((await getLanguagePolicy()).requiredForPublish).toEqual(["fa", "en"]);
  });

  it.each([
    ["بدون زبان پیش‌فرض", ["en"]],
    ["زبان پشتیبانی‌نشده", ["fa", "xx"]],
    ["فهرست خالی", []],
  ])("نامعتبر: %s", async (_name, required) => {
    await expect(saveLanguagePolicy({ requiredForPublish: required })).rejects.toThrow();
    expect((await getLanguagePolicy()).requiredForPublish).toEqual(["fa"]); // تغییری ذخیره نشده
  });
});

describe("سیاست تأیید", () => {
  it("پیش‌نفرض خاموش است و مقدار به boolean تبدیل می‌شود", async () => {
    expect((await getApprovalPolicy()).requireApproval).toBe(false);
    await saveApprovalPolicy({ requireApproval: "on" });
    expect((await getApprovalPolicy()).requireApproval).toBe(true);
    await saveApprovalPolicy({ requireApproval: undefined });
    expect((await getApprovalPolicy()).requireApproval).toBe(false);
  });
});