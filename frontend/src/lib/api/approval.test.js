import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { editDraft, fillEnglish, moveDeanToOtherFaculty } from "@/test/scenarios";
import { getMockUser } from "./mock/session";
import { getDraft, getPublishedDocument, submitDraft } from "./draft";
import { saveApprovalPolicy, saveLanguagePolicy } from "./settings";
import { decideRequest, getReviewRequest, listReviewRequests } from "./review";
import { listNotifications } from "./notifications";

beforeEach(resetMocks);

const SLUG = "a-rezaei";
const ORIGINAL_NAME = "دکتر علیرضا رضایی";

// کاربر هر بار تازه ساخته می‌شود تا تغییر نقش‌ها در تست دیده شود
const dean = () => getMockUser("dean");
const admin = () => getMockUser("admin");
const prof = () => getMockUser("professor");

const approval = (on) => saveApprovalPolicy({ requireApproval: on });
const publishedName = async () => (await getPublishedDocument(SLUG))?.identity.fullName.fa;

async function submitWithName(name) {
  await editDraft((doc) => {
    doc.identity.fullName.fa = name;
  });
  return submitDraft("");
}

describe("سیاست تأیید خاموش: انتشار مستقیم", () => {
  it("ارسال، نسخه را فوراً منتشر می‌کند", async () => {
    const res = await submitWithName("نام تازه");
    expect(res).toMatchObject({ ok: true, status: "published", versionNo: 1 });
    expect(await publishedName()).toBe("نام تازه");
    expect((await getDraft()).publishedNo).toBe(1);
  });

  it("درخواست یا اعلانی برای بازبین نمی‌سازد", async () => {
    await submitWithName("نام تازه");
    expect(await listReviewRequests(dean())).toEqual([]);
    expect((await listNotifications(dean())).unreadCount).toBe(0);
  });
});

describe("سیاست تأیید روشن", () => {
  beforeEach(() => approval(true));

  it("ارسال، منتشر نمی‌کند و در انتظار می‌ماند", async () => {
    const res = await submitWithName("نام تازه");
    expect(res).toMatchObject({ ok: true, status: "pending_approval", versionNo: 1 });
    expect(await getPublishedDocument(SLUG)).toBeNull();
    expect((await getDraft()).request).toMatchObject({ status: "pending_approval", versionNo: 1 });
  });

  it("نسخه‌ی منتشرشده‌ی قبلی تا تأیید دست‌نخورده می‌ماند", async () => {
    await approval(false);
    await submitWithName("نام ۱");
    await approval(true);
    await submitWithName("نام ۲");

    expect(await publishedName()).toBe("نام ۱");
    expect((await decideRequest(dean(), "v2", "approve")).ok).toBe(true);
    expect(await publishedName()).toBe("نام ۲");
  });

  it("تأیید، منتشر می‌کند و درخواست از فهرست بازبینی می‌رود", async () => {
    await submitWithName("نام تازه");
    expect((await decideRequest(dean(), "v1", "approve")).ok).toBe(true);

    expect(await publishedName()).toBe("نام تازه");
    expect((await getDraft()).publishedNo).toBe(1);
    expect(await listReviewRequests(dean())).toEqual([]);
  });

  it.each(["reject", "changes"])("«%s» بدون توضیح رد می‌شود", async (decision) => {
    await submitWithName("نام تازه");
    expect(await decideRequest(dean(), "v1", decision, "   ")).toMatchObject({ ok: false });
    expect((await getDraft()).request.status).toBe("pending_approval");
  });

  it("رد با توضیح، منتشر نمی‌کند و توضیح به استاد می‌رسد", async () => {
    await submitWithName("نام تازه");
    expect((await decideRequest(dean(), "v1", "reject", "دلیل رد")).ok).toBe(true);

    expect(await getPublishedDocument(SLUG)).toBeNull();
    expect((await getDraft()).request).toMatchObject({ status: "rejected", reviewNote: "دلیل رد" });
  });

  it("درخواست اصلاح و ارسال دوباره: نسخه‌ی تازه جایگزین می‌شود", async () => {
    await submitWithName("نام ۱");
    await decideRequest(dean(), "v1", "changes", "اصلاح کنید");
    expect((await getDraft()).request.status).toBe("changes_requested");

    await submitWithName("نام ۲");
    const requests = await listReviewRequests(dean());
    expect(requests.map((r) => r.versionId)).toEqual(["v2"]);
    expect((await getDraft()).request).toMatchObject({ status: "pending_approval", versionNo: 2 });
  });

  it("یک درخواست دوبار تصمیم‌گیری نمی‌شود، و درخواست ناموجود رد می‌شود", async () => {
    await submitWithName("نام تازه");
    expect((await decideRequest(dean(), "v1", "approve")).ok).toBe(true);
    expect((await decideRequest(dean(), "v1", "approve")).ok).toBe(false);
    expect((await decideRequest(dean(), "v99", "approve")).ok).toBe(false);
  });

  it("تصمیم نامعتبر رد می‌شود", async () => {
    await submitWithName("نام تازه");
    expect(await decideRequest(dean(), "v1", "delete")).toMatchObject({ ok: false });
  });
});

describe("اعلان‌های گردش تأیید", () => {
  beforeEach(() => approval(true));

  it("ارسال: فقط به بازبین‌ها اعلان می‌رسد، نه به استاد", async () => {
    await submitWithName("نام تازه");
    expect((await listNotifications(dean())).unreadCount).toBe(1);
    expect((await listNotifications(admin())).unreadCount).toBe(1);
    expect((await listNotifications(prof())).unreadCount).toBe(0);
    expect((await listNotifications(dean())).items[0]).toMatchObject({
      type: "review_requested",
      link: "/panel/review/v1",
    });
  });

  it("تصمیم: اعلان بازبین‌ها خوانده می‌شود و استاد اعلان نتیجه می‌گیرد", async () => {
    await submitWithName("نام تازه");
    await decideRequest(dean(), "v1", "approve");

    expect((await listNotifications(dean())).unreadCount).toBe(0);
    expect((await listNotifications(admin())).unreadCount).toBe(0); // مدیر کل هم خبردار می‌شود که رسیدگی شده
    expect((await listNotifications(prof())).items[0]).toMatchObject({ type: "review_approved", link: "/panel/profile" });
  });

  it.each([
    ["reject", "review_rejected"],
    ["changes", "review_changes"],
  ])("«%s» نوع اعلان درست برای استاد می‌سازد", async (decision, type) => {
    await submitWithName("نام تازه");
    await decideRequest(dean(), "v1", decision, "توضیح");
    expect((await listNotifications(prof())).items[0]).toMatchObject({ type, body: "توضیح" });
  });

  it("ارسال تازه، اعلان درخواست قبلی را می‌بندد", async () => {
    await submitWithName("نام ۱");
    await submitWithName("نام ۲");

    const { items, unreadCount } = await listNotifications(dean());
    expect(items).toHaveLength(2);
    expect(unreadCount).toBe(1);
    expect(items.filter((n) => !n.readAt).map((n) => n.link)).toEqual(["/panel/review/v2"]);
  });
});

describe("محدوده‌ی بازبین", () => {
  beforeEach(() => approval(true));

  it("استاد نه فهرست می‌بیند و نه تصمیم می‌گیرد", async () => {
    await submitWithName("نام تازه");
    expect(await listReviewRequests(prof())).toEqual([]);
    expect(await getReviewRequest(prof(), "v1")).toBeNull();
    expect((await decideRequest(prof(), "v1", "approve")).ok).toBe(false);
    expect(await getPublishedDocument(SLUG)).toBeNull();
  });

  it("مدیر دانشکده‌ی دیگر نه فهرست می‌بیند، نه تصمیم می‌گیرد، نه اعلان می‌گیرد", async () => {
    moveDeanToOtherFaculty();
    await submitWithName("نام تازه");

    expect(await listReviewRequests(dean())).toEqual([]);
    expect(await getReviewRequest(dean(), "v1")).toBeNull();
    expect((await decideRequest(dean(), "v1", "approve")).ok).toBe(false);
    expect((await listNotifications(dean())).unreadCount).toBe(0);

    // مدیر کل هنوز می‌بیند و می‌تواند
    expect(await listReviewRequests(admin())).toHaveLength(1);
    expect((await listNotifications(admin())).unreadCount).toBe(1);
  });
});

describe("جزئیات درخواست برای بازبین", () => {
  beforeEach(() => approval(true));

  it("اولین انتشار: فقط «اولین انتشار پروفایل» و بدون نسخه‌ی پایه", async () => {
    await submitWithName("نام تازه");
    const request = await getReviewRequest(dean(), "v1");
    expect(request.changes).toHaveLength(1);
    expect(request.changes[0].label).toBe("اولین انتشار پروفایل");
    expect(request.baseDocument).toBeNull();
    expect(request.baseVersionNo).toBeNull();
  });

  it("انتشار بعدی: فقط تفاوت با نسخه‌ی منتشرشده را نشان می‌دهد", async () => {
    await submitWithName(ORIGINAL_NAME);
    await decideRequest(dean(), "v1", "approve");
    await submitWithName("نام جدید");

    const request = await getReviewRequest(dean(), "v2");
    expect(request.baseVersionNo).toBe(1);
    expect(request.changes).toHaveLength(1);
    expect(request.changes[0]).toMatchObject({ kind: "changed", before: ORIGINAL_NAME, after: "نام جدید", locale: "fa" });
  });
});

describe("سیاست زبان در انتشار", () => {
  it("زبان انگلیسی الزامی: ارسال با ترجمه‌ی ناقص مسدود می‌شود", async () => {
    await saveLanguagePolicy({ requiredForPublish: ["fa", "en"] });
    const res = await submitDraft("");

    expect(res.ok).toBe(false);
    expect(res.issues.length).toBeGreaterThan(0);
    expect(res.issues.every((i) => i.locale === "en")).toBe(true);
    expect(await getPublishedDocument(SLUG)).toBeNull();
  });

  it("بعد از کامل‌کردن ترجمه، انتشار انجام می‌شود", async () => {
    await saveLanguagePolicy({ requiredForPublish: ["fa", "en"] });
    await editDraft(fillEnglish);
    expect(await submitDraft("")).toMatchObject({ ok: true, status: "published" });
  });

  it("فقط فارسی الزامی: ترجمه‌ی ناقص انگلیسی مانع نیست", async () => {
    expect((await submitDraft("")).ok).toBe(true);
  });

  it("نبودن نام فارسی مانع انتشار است", async () => {
    await editDraft((doc) => {
      doc.identity.fullName.fa = "";
    });
    const res = await submitDraft("");
    expect(res.ok).toBe(false);
    expect(res.issues.some((i) => i.message.includes("نام استاد"))).toBe(true);
  });
});