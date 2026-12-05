const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

// Mock: در حافظه‌ی پروسه (با ری‌استارت سرور برمی‌گردد به پیش‌فرض)
globalThis.__mockLanguagePolicy ??= {
  supportedLocales: ["fa", "en"],
  defaultLocale: "fa",
  requiredForPublish: ["fa"], // پیش‌فرض: فارسی الزامی، انگلیسی اختیاری
};

/** @returns {Promise<import("./types").LanguagePolicy>} */
export async function getLanguagePolicy() {
  if (USE_MOCKS) return globalThis.__mockLanguagePolicy;
  throw new Error("API واقعی هنوز وصل نشده است.");
}

export async function saveLanguagePolicy(next) {
  if (!USE_MOCKS) throw new Error("API واقعی هنوز وصل نشده است.");
  const current = globalThis.__mockLanguagePolicy;
  const required = next.requiredForPublish;
  // قواعد قرارداد: زیرمجموعه‌ی زبان‌های پشتیبانی‌شده و شامل زبان پیش‌فرض
  const valid =
    required.every((l) => current.supportedLocales.includes(l)) && required.includes(current.defaultLocale);
  if (!valid) throw new Error("سیاست زبان نامعتبر است.");
  globalThis.__mockLanguagePolicy = { ...current, requiredForPublish: required };
  return globalThis.__mockLanguagePolicy;
}