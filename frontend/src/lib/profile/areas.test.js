import { describe, expect, it } from "vitest";
import { blockedAreas, changedAreas } from "./areas";

const doc = {
  identity: { fullName: "الف" },
  acceptingStudents: { value: true },
  theme: { primaryColor: "#000" },
  contact: { email: "a@b.c" },
  menus: [],
  sidebar: [],
};

describe("changedAreas", () => {
  it("بدون تغییر، خالی است", () => {
    expect(changedAreas(doc, structuredClone(doc))).toEqual([]);
  });

  it("فقط بخش تغییرکرده را برمی‌گرداند", () => {
    const next = { ...doc, contact: { email: "x@y.z" } };
    expect(changedAreas(doc, next)).toEqual(["contact"]);
  });

  it("رنگ صفحه جزو اطلاعات پایه است", () => {
    const next = { ...doc, theme: { primaryColor: "#fff" } };
    expect(changedAreas(doc, next)).toEqual(["identity"]);
  });
});

describe("blockedAreas", () => {
  const next = { ...doc, contact: { email: "x@y.z" }, menus: [{ key: "new" }] };

  it("بخش بدون مجوز را گزارش می‌کند", () => {
    const allow = (code) => code !== "profile.contact.edit";
    expect(blockedAreas(doc, next, allow)).toHaveLength(1);
  });

  it("با همه‌ی مجوزها چیزی بسته نیست", () => {
    expect(blockedAreas(doc, next, () => true)).toEqual([]);
  });

  it("بدون هیچ مجوزی، هر دو بخش تغییرکرده بسته‌اند", () => {
    expect(blockedAreas(doc, next, () => false)).toHaveLength(2);
  });
});