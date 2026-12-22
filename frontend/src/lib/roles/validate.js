import { PERMISSIONS, SCOPE_TYPES } from "@/lib/permissions-registry";

/** ورودی: مقادیر تمیزشده. خروجی: { [field]: message } یا {} */
export function validateRole({ name, description, permissions, scopeTypes }) {
  const errors = {};

  if (!name) errors.name = "نام نقش الزامی است.";
  else if (name.length < 3 || name.length > 40) errors.name = "نام نقش باید بین ۳ تا ۴۰ نویسه باشد.";

  if (description.length > 200) errors.description = "توضیح حداکثر ۲۰۰ نویسه است.";

  if (scopeTypes.length === 0 || scopeTypes.some((s) => !SCOPE_TYPES.includes(s))) {
    errors.scopeTypes = "حداقل یک محدوده انتخاب کنید.";
  } else if (scopeTypes.includes("SELF") && scopeTypes.length > 1) {
    errors.scopeTypes = "محدوده‌ی «خود کاربر» با محدوده‌های دیگر ترکیب نمی‌شود.";
  }

  if (permissions.length === 0) {
    errors.permissions = "حداقل یک دسترسی انتخاب کنید.";
  } else if (permissions.some((c) => !PERMISSIONS[c])) {
    errors.permissions = "یکی از دسترسی‌ها نامعتبر است.";
  } else if (!errors.scopeTypes) {
    // هر دسترسی باید حداقل در یکی از محدوده‌های نقش معنا داشته باشد
    const bad = permissions.filter((c) => !PERMISSIONS[c].scopeTypes.some((s) => scopeTypes.includes(s)));
    if (bad.length > 0) {
      errors.permissions = `این دسترسی‌ها با محدوده‌ی نقش سازگار نیستند: ${bad.map((c) => PERMISSIONS[c].label).join("، ")}`;
    }
  }
  return errors;
}