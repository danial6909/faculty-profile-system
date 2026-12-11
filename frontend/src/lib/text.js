// نرمال‌سازی متن برای جست‌وجو و تشخیص تکراری (ي→ی، ك→ک، حذف نیم‌فاصله، ارقام فارسی/عربی→لاتین)
export function normalizeText(text) {
  return String(text ?? "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, "")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();
}