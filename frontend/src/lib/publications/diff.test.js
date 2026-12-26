import { describe, expect, it } from "vitest";
import { diffPublication } from "./diff";

const base = {
  title: "Original Title",
  year: 2024,
  venue: "IEEE",
  venueType: "journal",
  authors: [{ name: "A. Author" }],
  keywords: ["ai"],
  openAccess: false,
};

describe("diffPublication", () => {
  it("مقاله‌ی جدید: هر فیلد پرشده «افزوده» است", () => {
    const changes = diffPublication(null, base);
    expect(changes.length).toBeGreaterThan(0);
    expect(changes.every((c) => c.kind === "added")).toBe(true);
  });

  it("بدون تغییر: خالی", () => {
    expect(diffPublication(base, structuredClone(base))).toEqual([]);
  });

  it("فقط فیلد تغییرکرده گزارش می‌شود", () => {
    const changes = diffPublication(base, { ...base, title: "New Title" });
    expect(changes).toEqual([
      expect.objectContaining({ label: "عنوان", kind: "changed", before: "Original Title", after: "New Title" }),
    ]);
  });

  it("پاک‌کردن فیلد «حذف‌شده» است", () => {
    const changes = diffPublication({ ...base, volume: "12" }, base);
    expect(changes.find((c) => c.label === "جلد")).toMatchObject({ kind: "removed", before: "12", after: "" });
  });
});