const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const real = () => {
  throw new Error("API واقعی هنوز وصل نشده است.");
};

// Mock: در حافظه‌ی پروسه (با ری‌استارت سرور برمی‌گردد به پیش‌فرض)
globalThis.__mockLanguagePolicy ??= {
  supportedLocales: ["fa", "en"],
  defaultLocale: "fa",
  requiredForPublish: ["fa"], // پیش‌فرض: فارسی الزامی، انگلیسی اختیاری
};
// قرارداد v0.3 بخش ۱۰: approval_policies (محدوده، نوع محتوا، requireApproval). Mock: یک سیاست سراسری
globalThis.__mockApproval ??= { requireApproval: false };

/** @returns {Promise<import("./types").LanguagePolicy>} */
export async function getLanguagePolicy() {
  if (USE_MOCKS) return globalThis.__mockLanguagePolicy;
  return real();
}

export async function saveLanguagePolicy(next) {
  if (!USE_MOCKS) return real();
  const current = globalThis.__mockLanguagePolicy;
  const required = next.requiredForPublish;
  // قواعد قرارداد: زیرمجموعه‌ی زبان‌های پشتیبانی‌شده و شامل زبان پیش‌فرض
  const valid =
    required.every((l) => current.supportedLocales.includes(l)) && required.includes(current.defaultLocale);
  if (!valid) throw new Error("سیاست زبان نامعتبر است.");
  globalThis.__mockLanguagePolicy = { ...current, requiredForPublish: required };
  return globalThis.__mockLanguagePolicy;
}

export async function getApprovalPolicy() {
  if (USE_MOCKS) return globalThis.__mockApproval;
  return real();
}

export async function saveApprovalPolicy({ requireApproval }) {
  if (!USE_MOCKS) return real();
  globalThis.__mockApproval = { requireApproval: Boolean(requireApproval) };
  return globalThis.__mockApproval;
}