import { describe, expect, it } from "vitest";
import { createMockDocument } from "@/lib/api/mock/draft";
import { diffDocuments } from "./diff";

const fresh = () => createMockDocument();
const NAME = "دکتر علیرضا رضایی";

describe("diffDocuments", () => {
  it("بدون نسخه‌ی قبلی: فقط «اولین انتشار»", () => {
    const result = diffDocuments(null, fresh());
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ label: "اولین انتشار پروفایل", kind: "added" });
  });

  it("دو سند یکسان: بدون تفاوت", () => {
    expect(diffDocuments(fresh(), fresh())).toEqual([]);
  });

  it("تغییر نام فارسی: یک مورد با قبل و بعد و زبان", () => {
    const next = fresh();
    next.identity.fullName.fa = "نام جدید";
    expect(diffDocuments(fresh(), next)).toEqual([
      expect.objectContaining({ section: "اطلاعات پایه", kind: "changed", before: NAME, after: "نام جدید", locale: "fa" }),
    ]);
  });

  it("پر کردن ترجمه‌ی خالی «افزوده» گزارش می‌شود", () => {
    const before = fresh();
    before.identity.positionTitle.en = "";
    const next = fresh();
    next.identity.positionTitle.en = "Director";

    expect(diffDocuments(before, next)).toEqual([
      expect.objectContaining({ kind: "added", before: "", after: "Director", locale: "en" }),
    ]);
  });

  it("پاک‌کردن متن «حذف‌شده» گزارش می‌شود", () => {
    const next = fresh();
    next.identity.positionTitle.fa = "";

    expect(diffDocuments(fresh(), next)).toEqual([
      expect.objectContaining({ kind: "removed", after: "", locale: "fa" }),
    ]);
  });

  it("ایمیل خصوصی هرگز به بازبین نشان داده نمی‌شود", () => {
    const next = fresh();
    next.contact.email.value = "secret-private@example.com";
    const result = diffDocuments(fresh(), next);
    expect(result).toEqual([]);
    expect(JSON.stringify(result)).not.toContain("secret-private");
  });

  it("ایمیل عمومی‌شده نمایش داده می‌شود", () => {
    const next = fresh();
    next.contact.email.visibility = "public";
    const result = diffDocuments(fresh(), next);
    expect(result.some((c) => c.after === "a-rezaei@example.ac.ir")).toBe(true);
  });

  it("تصویر به‌صورت «(تصویر)» نشان داده می‌شود نه داده‌ی خام", () => {
    const next = fresh();
    next.identity.avatarUrl = "data:image/png;base64,AAAA";
    const result = diffDocuments(fresh(), next);
    expect(result[0].after).toBe("(تصویر)");
    expect(JSON.stringify(result)).not.toContain("base64");
  });

  it("شناسه‌ی داخلی تصویر در تفاوت‌ها نمی‌آید", () => {
    const next = fresh();
    next.identity.avatarMediaId = "media_1";
    expect(diffDocuments(fresh(), next)).toEqual([]);
  });

  it("منوی جدید، منوی حذف‌شده و بلوک اضافه‌شده گزارش می‌شوند", () => {
    const next = fresh();
    next.menus.push({ key: "extra", order: 9, title: { fa: "جدید", en: "New" }, blocks: [] });
    next.menus = next.menus.filter((m) => m.key !== "teaching");
    next.menus.find((m) => m.key === "about").blocks.push({
      id: "blk_new",
      type: "heading",
      data: { level: 2, text: { fa: "تیتر", en: "Title" } },
    });

    const labels = diffDocuments(fresh(), next).map((c) => c.label);
    expect(labels).toContain("منوی جدید اضافه شد");
    expect(labels).toContain("منو حذف شد");
    expect(labels.some((l) => l.includes("اضافه شد") && l.includes("بلوک"))).toBe(true);
  });

  it("جابه‌جایی بلوک‌ها «ترتیب عوض شده» گزارش می‌شود", () => {
    const next = fresh();
    const menu = next.menus.find((m) => m.key === "education");
    [menu.blocks[0], menu.blocks[1]] = [menu.blocks[1], menu.blocks[0]];
    expect(diffDocuments(fresh(), next).some((c) => c.label.includes("ترتیب"))).toBe(true);
  });
});