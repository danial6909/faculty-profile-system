import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { fillEnglish } from "@/test/scenarios";
import { createMockDocument } from "@/lib/api/mock/draft";
import { getProfessorContext } from "@/lib/api/draft";
import { checkLocale, reviewDocument } from "./validate";

let ctx;
beforeEach(async () => {
  resetMocks();
  ctx = await getProfessorContext();
});

const fresh = () => createMockDocument();
const policy = (requiredForPublish) => ({ supportedLocales: ["fa", "en"], defaultLocale: "fa", requiredForPublish });

describe("checkLocale", () => {
  it("سند Mock در فارسی کامل است", () => {
    expect(checkLocale(fresh(), "fa", ctx).issues).toEqual([]);
  });

  it("منو بدون عنوان انگلیسی گزارش می‌شود و هدفش همان منوست", () => {
    const { issues } = checkLocale(fresh(), "en", ctx);
    const issue = issues.find((i) => i.target?.area === "menu" && i.target.menuKey === "teaching");
    expect(issue).toBeDefined();
    expect(issue.locale).toBe("en");
  });

  it("بلوک خالی در هر دو زبان مانع نیست", () => {
    const base = checkLocale(fresh(), "en", ctx).issues.length;
    const doc = fresh();
    doc.menus[0].blocks.push({ id: "blk_empty", type: "heading", data: { level: 2, text: { fa: "", en: "" } } });
    expect(checkLocale(doc, "en", ctx).issues).toHaveLength(base);
  });
});

describe("reviewDocument", () => {
  it("فقط فارسی الزامی: انگلیسی ناقص «اختیاری» است نه مسدودکننده", () => {
    const { blocking, optional } = reviewDocument(fresh(), ctx, policy(["fa"]));
    expect(blocking).toEqual([]);
    expect(optional.length).toBeGreaterThan(0);
  });

  it("فارسی و انگلیسی الزامی: همان موارد مسدودکننده می‌شوند", () => {
    const { blocking, optional } = reviewDocument(fresh(), ctx, policy(["fa", "en"]));
    expect(blocking.length).toBeGreaterThan(0);
    expect(blocking.every((i) => i.locale === "en")).toBe(true);
    expect(optional).toEqual([]);
  });

  it("با ترجمه‌ی کامل، هیچ‌چیز مسدود نیست", () => {
    const doc = fresh();
    fillEnglish(doc);
    expect(reviewDocument(doc, ctx, policy(["fa", "en"])).blocking).toEqual([]);
  });

  it("درصد هر زبان در نتیجه هست", () => {
    const { byLocale } = reviewDocument(fresh(), ctx, policy(["fa"]));
    expect(byLocale.fa.percent).toBe(100);
    expect(byLocale.en.percent).toBeLessThan(100);
  });
});