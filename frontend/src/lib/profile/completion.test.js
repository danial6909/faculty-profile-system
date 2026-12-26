import { beforeEach, describe, expect, it } from "vitest";
import { resetMocks } from "@/test/helpers";
import { fillEnglish } from "@/test/scenarios";
import { createMockDocument } from "@/lib/api/mock/draft";
import { getProfessorContext } from "@/lib/api/draft";
import { computeCompletion } from "./completion";

let ctx;
beforeEach(async () => {
  resetMocks();
  ctx = await getProfessorContext();
});

const fresh = () => createMockDocument();
const section = (result, key) => result.sections.find((s) => s.key === key);
const withLinks = (links) => {
  const doc = fresh();
  doc.contact.links = { orcid: null, scholar: null, github: null, researchgate: null, website: null, ...links };
  return doc;
};

describe("ساختار", () => {
  it("مجموع وزن بخش‌ها ۱۰۰ است", () => {
    const { sections } = computeCompletion(fresh(), ctx);
    expect(sections.reduce((sum, s) => sum + s.weight, 0)).toBe(100);
  });

  it("سند Mock: ناقص ولی نه خالی", () => {
    const result = computeCompletion(fresh(), ctx);
    expect(result.percent).toBeGreaterThan(0);
    expect(result.percent).toBeLessThan(100);
    expect(section(result, "avatar").percent).toBe(0);
    expect(section(result, "publications").percent).toBe(100);
  });

  it("بخش کامل، پیشنهاد اقدام ندارد", () => {
    const result = computeCompletion(fresh(), ctx);
    expect(section(result, "summary").missing).toEqual([]);
  });
});

describe("وزن و اعتبار فیلدها", () => {
  it("افزودن تصویر دقیقاً ۱۰ درصد اضافه می‌کند", () => {
    const base = computeCompletion(fresh(), ctx).percent;
    const doc = fresh();
    doc.identity.avatarUrl = "data:image/webp;base64,AAAA";
    expect(computeCompletion(doc, ctx).percent - base).toBe(10);
  });

  it("معرفی فقط‌فاصله، کامل حساب نمی‌شود", () => {
    const doc = fresh();
    doc.identity.summary.fa = "   ";
    expect(section(computeCompletion(doc, ctx), "summary").percent).toBe(0);
  });

  it.each([
    ["ORCID نامعتبر", { orcid: "1234" }, 0],
    ["آدرس غیر http", { scholar: "javascript:alert(1)" }, 0],
    ["آدرس بدون پروتکل", { website: "example.com" }, 0],
    ["ORCID معتبر", { orcid: "0000-0002-1234-567X" }, 100],
    ["آدرس https معتبر", { scholar: "https://scholar.google.com/citations?user=x" }, 100],
  ])("پیوندها: %s", (_name, links, expected) => {
    expect(section(computeCompletion(withLinks(links), ctx), "links").percent).toBe(expected);
  });

  it("سابقه‌ی تحصیلی بدون مدرک یا دانشگاه کامل نیست و پیشنهاد به همان بلوک می‌رود", () => {
    const doc = fresh();
    const block = doc.menus.flatMap((m) => m.blocks).find((b) => b.type === "education_list");
    block.data.items = [{ degree: { fa: "  ", en: "" }, institution: { fa: "دانشگاه", en: "" } }];

    const education = section(computeCompletion(doc, ctx), "education");
    expect(education.percent).toBe(0);
    expect(education.missing[0].target).toMatchObject({ area: "block", menuKey: "education", blockId: block.id });
  });

  it("بدون مقاله‌ی منتشرشده، بخش مقالات صفر است و هدفی در ویرایشگر ندارد", () => {
    const publications = section(computeCompletion(fresh(), { ...ctx, publications: [] }), "publications");
    expect(publications.percent).toBe(0);
    expect(publications.missing[0].target).toBeNull();
  });
});

describe("ترجمه‌ی انگلیسی", () => {
  it("سند Mock ناقص است و پیشنهادها زبان en دارند", () => {
    const result = computeCompletion(fresh(), ctx);
    expect(result.locales.en.percent).toBeLessThan(100);
    expect(result.locales.fa.percent).toBe(100);
    const en = section(result, "translation_en");
    expect(en.missing.length).toBeGreaterThan(0);
    expect(en.missing.length).toBeLessThanOrEqual(4);
    expect(en.missing.every((m) => m.locale === "en")).toBe(true);
  });

  it("با تکمیل ترجمه، بخش کامل و درصد کل بیشتر می‌شود", () => {
    const base = computeCompletion(fresh(), ctx);
    const doc = fresh();
    fillEnglish(doc);
    const result = computeCompletion(doc, ctx);

    expect(result.locales.en.percent).toBe(100);
    expect(section(result, "translation_en").missing).toEqual([]);
    expect(result.percent).toBeGreaterThan(base.percent);
  });
});