// حروف فارسی/عربی بدون ارقام (۰-۹ فارسی: \u06F0-\u06F9 و عربی: \u0660-\u0669) و بدون علائم نگارشی
const FA_LETTER = /[\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/;
const LATIN_LETTER = /[a-z]/i;

const MIN = 3;
const MAX = 80;

// قوانین مشترک بین دو زبان: خالی نبودن و طول
function checkLength(value) {
  if (!value) return "این فیلد الزامی است.";
  if (value.length < MIN) return `حداقل ${MIN} نویسه لازم است.`;
  if (value.length > MAX) return `حداکثر ${MAX} نویسه مجاز است.`;
  return null;
}

/**
 * نام دوزبانه‌ی دانشکده/گروه را بررسی می‌کند.
 * ورودی: { fa, en } (قبلاً trim شده‌اند)
 * خروجی: { fa?: "…", en?: "…" }؛ اگر همه‌چیز درست بود: {}
 */
export function validateOrgNames({ fa, en }) {
  const errors = {};

  // نام فارسی: طول، و حداقل یک حرف فارسی (تا «۱۲۳۴» یا «ab» پذیرفته نشود)
  const faLength = checkLength(fa);
  if (faLength) errors.fa = faLength;
  else if (!FA_LETTER.test(fa)) errors.fa = "نام فارسی باید حداقل یک حرف فارسی داشته باشد.";

  // نام انگلیسی: طول، حداقل یک حرف لاتین، و هیچ حرف فارسی
  const enLength = checkLength(en);
  if (enLength) errors.en = enLength;
  else if (FA_LETTER.test(en)) errors.en = "نام انگلیسی نباید حرف فارسی داشته باشد.";
  else if (!LATIN_LETTER.test(en)) errors.en = "نام انگلیسی باید حداقل یک حرف لاتین داشته باشد.";

  return errors;
}