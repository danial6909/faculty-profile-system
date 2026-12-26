import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { moveDeanToOtherFaculty } from "@/test/scenarios";
import { getMockUser } from "./mock/session";
import { saveApprovalPolicy } from "./settings";
import { getProfessorContext } from "./draft";
import {
  createPublication,
  deletePublication,
  listPublications,
  listPublicationsForProfile,
  updatePublication,
} from "./publications";
import { decideRequest, getReviewRequest, listReviewRequests } from "./review";
import { listNotifications } from "./notifications";

beforeEach(resetMocks);

const OWNER = "Dr Rezaei";
const dean = () => getMockUser("dean");
const FIELDS = [
  "title", "titleEn", "venue", "venueType", "year", "volume", "issue",
  "pages", "doi", "url", "authors", "keywords", "openAccess", "abstract",
];

const pickFields = (item) =>
  Object.fromEntries(FIELDS.filter((key) => key in item).map((key) => [key, structuredClone(item[key])]));

// مقدار معتبر فرم: از اولین مقاله‌ی seed ساخته می‌شود تا به شکل دقیق فیلدها وابسته نباشیم
async function formValues(overrides = {}) {
  const { items } = await listPublications();
  return { ...pickFields(items[0]), doi: "10.5555/f8b.1", title: "A Study of Approval Flows", year: 2025, ...overrides };
}

const profileCount = async () => (await listPublicationsForProfile()).length;
const titleOnProfile = async (id) => (await listPublicationsForProfile()).find((p) => p.id === id)?.title;
const ownView = async (id) => (await listPublications()).items.find((p) => p.id === id);
const pubRequests = async (me) => (await listReviewRequests(me)).filter((r) => r.kind === "publication");

describe("سیاست تأیید خاموش", () => {
  it("مقاله‌ی جدید فوراً در پروفایل و آمار می‌آید", async () => {
    const before = await profileCount();
    const res = await createPublication(await formValues(), OWNER);

    expect(res).toMatchObject({ ok: true, pending: false });
    expect(await profileCount()).toBe(before + 1);
    expect(await pubRequests(dean())).toEqual([]);
  });

  it("ویرایش مستقیم اعمال می‌شود", async () => {
    const target = (await listPublications()).items[0];
    const res = await updatePublication(target.id, { ...pickFields(target), title: "Edited Title Directly" });
    expect(res).toMatchObject({ ok: true, pending: false });
    expect(await titleOnProfile(target.id)).toBe("Edited Title Directly");
  });
});

describe("سیاست تأیید روشن: مقاله‌ی جدید", () => {
  beforeEach(() => saveApprovalPolicy({ requireApproval: true }));

  it("منتشر نمی‌شود و در پروفایل و آمار نیست", async () => {
    const before = await profileCount();
    const articlesBefore = (await getProfessorContext()).stats.articlesCount;

    const res = await createPublication(await formValues(), OWNER);
    expect(res).toMatchObject({ ok: true, pending: true });

    expect(await profileCount()).toBe(before);
    expect((await getProfessorContext()).stats.articlesCount).toBe(articlesBefore);
  });

  it("استاد آن را با وضعیت «در انتظار» و غیرمنتشر می‌بیند", async () => {
    const { item } = await createPublication(await formValues(), OWNER);
    expect(await ownView(item.id)).toMatchObject({ isLive: false, approval: { state: "pending_approval" } });
  });

  it("بازبین درخواست «مقاله‌ی جدید» را می‌بیند", async () => {
    const { item } = await createPublication(await formValues(), OWNER);
    const requests = await pubRequests(dean());
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({ versionId: item.id, isNew: true, title: "A Study of Approval Flows" });
  });

  it("تأیید، مقاله را منتشر می‌کند و به استاد اعلان می‌دهد", async () => {
    const before = await profileCount();
    const { item } = await createPublication(await formValues(), OWNER);

    expect((await decideRequest(dean(), item.id, "approve")).ok).toBe(true);
    expect(await profileCount()).toBe(before + 1);
    expect(await ownView(item.id)).toMatchObject({ isLive: true, approval: null });
    expect((await listNotifications(getMockUser("professor"))).items[0].type).toBe("review_approved");
  });

  it("رد: منتشر نمی‌شود و دلیل را استاد می‌بیند", async () => {
    const before = await profileCount();
    const { item } = await createPublication(await formValues(), OWNER);

    expect((await decideRequest(dean(), item.id, "reject", "")).ok).toBe(false); // بدون دلیل
    expect((await decideRequest(dean(), item.id, "reject", "کیفیت پایین")).ok).toBe(true);

    expect(await profileCount()).toBe(before);
    expect(await ownView(item.id)).toMatchObject({ approval: { state: "rejected", reviewNote: "کیفیت پایین" } });
  });

  it("حذف مقاله‌ی در انتظار، درخواست و اعلانش را پاک می‌کند", async () => {
    const { item } = await createPublication(await formValues(), OWNER);
    expect((await listNotifications(dean())).unreadCount).toBe(1);

    expect((await deletePublication(item.id)).ok).toBe(true);
    expect((await listNotifications(dean())).unreadCount).toBe(0);
    expect((await listNotifications(dean())).items).toEqual([]);
    expect(await pubRequests(dean())).toEqual([]);
    expect(await getReviewRequest(dean(), item.id)).toBeNull();
  });

  it("مدیر دانشکده‌ی دیگر درخواست را نمی‌بیند و نمی‌تواند تأیید کند", async () => {
    moveDeanToOtherFaculty();
    const { item } = await createPublication(await formValues(), OWNER);

    expect(await pubRequests(dean())).toEqual([]);
    expect((await decideRequest(dean(), item.id, "approve")).ok).toBe(false);
    expect(await ownView(item.id)).toMatchObject({ isLive: false });
  });
});

describe("سیاست تأیید روشن: ویرایش مقاله‌ی منتشرشده", () => {
  beforeEach(() => saveApprovalPolicy({ requireApproval: true }));

  const NEW_TITLE = "Edited Title Pending Review";
  const edit = async (target) => updatePublication(target.id, { ...pickFields(target), title: NEW_TITLE });
  const firstPublished = async () => (await listPublications()).items[0];

  it("نسخه‌ی عمومی تا تأیید همان قبلی است، ولی استاد پیشنهاد خودش را می‌بیند", async () => {
    const target = await firstPublished();
    expect(await edit(target)).toMatchObject({ ok: true, pending: true });

    expect(await titleOnProfile(target.id)).toBe(target.title);
    expect(await ownView(target.id)).toMatchObject({
      title: NEW_TITLE,
      isLive: true,
      approval: { state: "pending_approval" },
    });
  });

  it("بازبین «ویرایش مقاله» و تفاوت عنوان را می‌بیند", async () => {
    const target = await firstPublished();
    await edit(target);

    const [request] = await pubRequests(dean());
    expect(request).toMatchObject({ versionId: target.id, isNew: false });

    const detail = await getReviewRequest(dean(), target.id);
    const change = detail.changes.find((c) => c.label === "عنوان");
    expect(change).toMatchObject({ kind: "changed", before: target.title, after: NEW_TITLE });
  });

  it("تأیید، نسخه‌ی عمومی را عوض می‌کند", async () => {
    const target = await firstPublished();
    await edit(target);
    expect((await decideRequest(dean(), target.id, "approve")).ok).toBe(true);
    expect(await titleOnProfile(target.id)).toBe(NEW_TITLE);
  });

  it("رد، نسخه‌ی منتشرشده را دست‌نخورده می‌گذارد", async () => {
    const target = await firstPublished();
    await edit(target);
    await decideRequest(dean(), target.id, "reject", "نیاز به بازبینی");

    expect(await titleOnProfile(target.id)).toBe(target.title);
    expect(await ownView(target.id)).toMatchObject({ approval: { state: "rejected" } });
  });

  it("درخواست اصلاح و ویرایش دوباره: به «در انتظار» برمی‌گردد و توضیح قبلی پاک می‌شود", async () => {
    const target = await firstPublished();
    await edit(target);
    await decideRequest(dean(), target.id, "changes", "عنوان را کوتاه کنید");
    expect(await ownView(target.id)).toMatchObject({ approval: { state: "changes_requested", reviewNote: "عنوان را کوتاه کنید" } });

    await updatePublication(target.id, { ...pickFields(target), title: "Shorter Title" });
    expect(await ownView(target.id)).toMatchObject({ approval: { state: "pending_approval", reviewNote: null } });
  });

  it("دو ویرایش پشت‌سرهم: فقط اعلان آخر باز می‌ماند", async () => {
    const target = await firstPublished();
    await edit(target);
    await updatePublication(target.id, { ...pickFields(target), title: "Second Edit" });

    expect((await listNotifications(dean())).unreadCount).toBe(1);
    expect(await pubRequests(dean())).toHaveLength(1);
  });
});

describe("اعتبارسنجی و تکراری‌ها", () => {
  it("عنوان خالی با validation_error رد می‌شود", async () => {
    const res = await createPublication(await formValues({ title: "" }), OWNER);
    expect(res).toMatchObject({ ok: false, code: "validation_error" });
    expect(res.errors.title).toBeDefined();
  });

  it("DOI تکراری رد می‌شود و شناسه‌ی مقاله‌ی موجود را می‌دهد", async () => {
    const first = await createPublication(await formValues(), OWNER);
    const second = await createPublication(await formValues({ title: "Another Title Entirely" }), OWNER);

    expect(second).toMatchObject({ ok: false, code: "duplicate", existingId: first.item.id });
    expect(second.errors.doi).toBeDefined();
  });

  it("ویرایش مقاله با DOI مقاله‌ی دیگر رد می‌شود", async () => {
    await createPublication(await formValues(), OWNER);
    const other = (await listPublications()).items.find((p) => p.doi !== "10.5555/f8b.1");
    const res = await updatePublication(other.id, { ...pickFields(other), doi: "10.5555/f8b.1" });
    expect(res).toMatchObject({ ok: false, code: "duplicate" });
  });

  it("ویرایش مقاله‌ی ناموجود not_found می‌دهد", async () => {
    expect(await updatePublication("pub_999", await formValues())).toMatchObject({ ok: false, code: "not_found" });
  });
});