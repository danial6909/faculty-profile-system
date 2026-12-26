import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { getMockUser } from "./mock/session";
import {
  listNotifications,
  markNotificationsRead,
  notifyProfessor,
  notifyReviewers,
  resolveNotifications,
  retractNotifications,
} from "./notifications";

beforeEach(resetMocks);

const dean = () => getMockUser("dean");
const admin = () => getMockUser("admin");
const prof = () => getMockUser("professor");
const payload = (link, title = "عنوان") => ({ type: "review_requested", title, body: "متن", link });

describe("ساخت اعلان", () => {
  it("notifyReviewers فقط به کسانی می‌رسد که permission تأیید را در محدوده دارند", async () => {
    notifyReviewers(payload("/a"));
    expect((await listNotifications(dean())).unreadCount).toBe(1);
    expect((await listNotifications(admin())).unreadCount).toBe(1);
    expect((await listNotifications(prof())).unreadCount).toBe(0);
  });

  it("notifyProfessor فقط به استاد می‌رسد", async () => {
    notifyProfessor(payload("/b"));
    expect((await listNotifications(prof())).unreadCount).toBe(1);
    expect((await listNotifications(dean())).unreadCount).toBe(0);
  });
});

describe("فهرست", () => {
  it("جدیدترین اول است و limit رعایت می‌شود", async () => {
    notifyProfessor(payload("/1", "اول"));
    notifyProfessor(payload("/2", "دوم"));
    notifyProfessor(payload("/3", "سوم"));

    const all = await listNotifications(prof());
    expect(all.items.map((n) => n.title)).toEqual(["سوم", "دوم", "اول"]);

    const limited = await listNotifications(prof(), { limit: 2 });
    expect(limited.items).toHaveLength(2);
    expect(limited.unreadCount).toBe(3); // شمارنده به limit وابسته نیست
  });

  it("شناسه‌ی کاربر هرگز به بیرون نشت نمی‌کند", async () => {
    notifyProfessor(payload("/a"));
    const { items } = await listNotifications(prof());
    expect(items[0]).not.toHaveProperty("userId");
  });
});

describe("خوانده‌شدن", () => {
  it("کاربر فقط اعلان‌های خودش را علامت می‌زند", async () => {
    notifyReviewers(payload("/a"));
    const adminId = (await listNotifications(admin())).items[0].id;

    await markNotificationsRead(dean(), { ids: [adminId] });
    expect((await listNotifications(admin())).unreadCount).toBe(1); // اعلان مدیر کل دست نخورد
  });

  it("با ids، فقط همان‌ها؛ با all، همه‌ی اعلان‌های خود کاربر", async () => {
    notifyProfessor(payload("/1"));
    notifyProfessor(payload("/2"));
    const [newer, older] = (await listNotifications(prof())).items;

    await markNotificationsRead(prof(), { ids: [older.id] });
    expect((await listNotifications(prof())).unreadCount).toBe(1);

    await markNotificationsRead(prof(), { all: true });
    expect((await listNotifications(prof())).unreadCount).toBe(0);
    expect(newer.id).not.toBe(older.id);
  });
});

describe("resolve و retract", () => {
  it("resolve، اعلان‌های آن لینک را برای همه خوانده می‌کند ولی نگه می‌دارد", async () => {
    notifyReviewers(payload("/a"));
    notifyReviewers(payload("/other"));
    resolveNotifications("/a");

    const { items, unreadCount } = await listNotifications(dean());
    expect(items).toHaveLength(2);
    expect(unreadCount).toBe(1);
    expect(items.find((n) => n.link === "/a").readAt).not.toBeNull();
  });

  it("retract، اعلان‌های آن لینک را کاملاً پاک می‌کند", async () => {
    notifyReviewers(payload("/a"));
    notifyReviewers(payload("/other"));
    retractNotifications("/a");

    const { items } = await listNotifications(dean());
    expect(items.map((n) => n.link)).toEqual(["/other"]);
  });
});