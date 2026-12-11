import { RESOLVERS, BLOCK_LABELS } from "./resolve";

const NAME = { fa: "فارسی", en: "English" };
const text = (value, locale) => (value?.[locale] ?? "").trim();

/**
 * مواردی که در این زبان کامل نیستند و در صفحه‌ی عمومی نمایش داده نمی‌شوند.
 * units = تعداد واحدهای بررسی‌شده (برای درصد). issue = { locale, message, target }
 */
export function checkLocale(doc, locale, ctx) {
  const issues = [];
  let units = 1;
  const add = (message, target) => issues.push({ locale, message, target });

  if (!text(doc.identity.fullName, locale)) {
    add(`نام استاد در ${NAME[locale]} وارد نشده است.`, { area: "identity" });
  }

  const checkBlocks = (blocks, where, menuKey) => {
    for (const block of blocks) {
      const resolver = RESOLVERS[block.type];
      if (!resolver) continue;

      // بلوکی که در هیچ زبانی محتوا ندارد (مثلاً تازه ساخته شده) در هیچ‌جا نمایش داده نمی‌شود و مانع انتشار نیست
      const filledSomewhere = ["fa", "en"].some((l) => resolver(block.data, l, ctx, false).data);
      if (!filledSomewhere) continue;

      units += Array.isArray(block.data.items) ? Math.max(1, block.data.items.length) : 1;

      const label = BLOCK_LABELS[block.type] ?? block.type;
      const result = resolver(block.data, locale, ctx, false);
      const target = { area: "block", menuKey, blockId: block.id };

      if (!result.data && !result.silent && result.notes.length === 0) {
        add(`${where} ← «${label}»: در ${NAME[locale]} کامل نیست.`, target);
      }
      for (const note of result.notes) {
        add(`${where} ← «${label}»: ${note} در ${NAME[locale]} کامل نیست.`, target);
      }
    }
  };

  for (const menu of doc.menus) {
    units += 1;
    const where = `منوی «${text(menu.title, "fa") || "بدون عنوان"}»`;
    if (!text(menu.title, locale)) {
      add(`عنوان ${where} در ${NAME[locale]} وارد نشده است.`, { area: "menu", menuKey: menu.key });
    }
    checkBlocks(menu.blocks, where, menu.key);
  }
  checkBlocks(doc.sidebar, "سایدبار", null);

  return { issues, units };
}

const percentOf = ({ issues, units }) => (units ? Math.max(0, Math.round(100 * (1 - issues.length / units))) : 100);

/** نتیجه‌ی بررسی برای انتشار، بر اساس سیاست زبان (قرارداد v0.3، بخش ۵.۴) */
export function reviewDocument(doc, ctx, policy) {
  const byLocale = {};
  for (const locale of policy.supportedLocales) {
    const result = checkLocale(doc, locale, ctx);
    byLocale[locale] = { ...result, percent: percentOf(result) };
  }
  const blocking = policy.requiredForPublish.flatMap((l) => byLocale[l].issues);
  const optional = policy.supportedLocales
    .filter((l) => !policy.requiredForPublish.includes(l))
    .flatMap((l) => byLocale[l].issues);
  return { byLocale, blocking, optional };
}