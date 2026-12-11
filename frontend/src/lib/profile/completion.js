import { checkLocale } from "./validate";

const has = (value) => Boolean((value ?? "").trim());
const isHttp = (v) => /^https?:\/\//i.test(v ?? "");
const isOrcidValue = (v) => /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(v ?? "");

export function computeCompletion(doc, ctx) {
  const { identity, contact } = doc;
  const entries = doc.menus.flatMap((m) => m.blocks.map((block) => ({ menuKey: m.key, block })));
  const firstOf = (type) => entries.find((e) => e.block.type === type);
  const itemsOf = (type) => entries.filter((e) => e.block.type === type).flatMap((e) => e.block.data.items ?? []);

  const en = checkLocale(doc, "en", ctx);
  const enPercent = en.units ? Math.max(0, Math.round(100 * (1 - en.issues.length / en.units))) : 100;
  const fa = checkLocale(doc, "fa", ctx);
  const faPercent = fa.units ? Math.max(0, Math.round(100 * (1 - fa.issues.length / fa.units))) : 100;

  const links = contact.links ?? {};
  const hasLink =
    isOrcidValue(links.orcid) || [links.scholar, links.github, links.researchgate, links.website].some(isHttp);

  // هر بخش: done (۰ یا ۱۰۰)، یا percent پیوسته. missing = پیشنهاد اقدام
  const rules = [
    {
      key: "avatar", label: "تصویر پروفایل", weight: 10, done: Boolean(identity.avatarUrl),
      missing: [{ message: "تصویر پروفایل را اضافه کنید.", target: { area: "identity" } }],
    },
    {
      key: "summary", label: "معرفی کوتاه", weight: 10, done: has(identity.summary?.fa),
      missing: [{ message: "یک معرفی کوتاه بنویسید.", target: { area: "identity" } }],
    },
    {
      key: "interests", label: "علایق پژوهشی", weight: 10, done: (identity.interests?.fa?.length ?? 0) > 0,
      missing: [{ message: "علایق پژوهشی خود را اضافه کنید.", target: { area: "menu", menuKey: doc.menus[0]?.key } }],
    },
    {
      key: "education", label: "سوابق تحصیلی", weight: 15,
      done: itemsOf("education_list").some((i) => has(i.degree?.fa) && has(i.institution?.fa)),
      missing: [
        {
          message: "حداقل یک سابقه‌ی تحصیلی ثبت کنید.",
          target: firstOf("education_list") ? { area: "block", ...pick(firstOf("education_list")) } : { area: "menu", menuKey: doc.menus[0]?.key },
        },
      ],
    },
    {
      key: "teaching", label: "دروس", weight: 10, done: itemsOf("teaching_list").some((i) => has(i.title?.fa)),
      missing: [
        {
          message: "دروسی که تدریس می‌کنید را اضافه کنید.",
          target: firstOf("teaching_list") ? { area: "block", ...pick(firstOf("teaching_list")) } : { area: "menu", menuKey: doc.menus[0]?.key },
        },
      ],
    },
    {
      key: "publications", label: "مقالات", weight: 15, done: (ctx.publications?.length ?? 0) > 0,
      missing: [{ message: "مقالات علمی خود را از بخش «مقالات و انتشارات» ثبت کنید.", target: null }],
    },
    {
      key: "contact", label: "اطلاعات تماس", weight: 10,
      done: has(contact.officeLabel?.fa) && (contact.officeHours?.length ?? 0) > 0,
      missing: [{ message: "محل دفتر و ساعات حضور را کامل کنید.", target: { area: "contact" } }],
    },
    {
      key: "links", label: "پیوندهای علمی", weight: 5, done: hasLink,
      missing: [{ message: "ORCID یا Google Scholar خود را اضافه کنید.", target: { area: "contact" } }],
    },
    {
      key: "translation_en", label: "ترجمه‌ی انگلیسی", weight: 15, percent: enPercent,
      missing: en.issues.slice(0, 4).map((i) => ({ message: i.message, target: i.target, locale: "en" })),
    },
  ];

  const sections = rules.map((r) => {
    const percent = r.percent ?? (r.done ? 100 : 0);
    return { key: r.key, label: r.label, weight: r.weight, percent, missing: percent === 100 ? [] : r.missing };
  });
  const percent = Math.round(sections.reduce((sum, s) => sum + (s.weight * s.percent) / 100, 0));

  return { percent, sections, locales: { fa: { percent: faPercent }, en: { percent: enPercent } } };
}

const pick = (entry) => ({ menuKey: entry.menuKey, blockId: entry.block.id });