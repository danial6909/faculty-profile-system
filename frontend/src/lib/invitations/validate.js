// حروف فارسی بدون ارقام (ارقام فارسی داخل \u0600-\u06FF می‌افتند، پس بازه‌ی حروف جدا نوشته شده)
const FA_LETTER = /[\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/;
const LATIN_LETTER = /[a-z]/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const required = "این فیلد الزامی است.";

function checkName(value, { lang }) {
  if (!value) return required;
  if (value.length < 3) return "حداقل ۳ نویسه لازم است.";
  if (value.length > 80) return "حداکثر ۸۰ نویسه مجاز است.";
  if (lang === "fa" && !FA_LETTER.test(value)) return "نام فارسی باید حرف فارسی داشته باشد.";
  if (lang === "en") {
    if (FA_LETTER.test(value)) return "نام انگلیسی نباید حرف فارسی داشته باشد.";
    if (!LATIN_LETTER.test(value)) return "نام انگلیسی باید حرف لاتین داشته باشد.";
  }
  return null;
}

/** ورودی: مقادیر trim‌شده. خروجی: { [field]: message } یا {} */
export function validateInvite({ fullNameFa, fullNameEn, email, facultyId, departmentId }) {
  const errors = {};
  const fa = checkName(fullNameFa, { lang: "fa" });
  const en = checkName(fullNameEn, { lang: "en" });
  if (fa) errors.fullNameFa = fa;
  if (en) errors.fullNameEn = en;

  if (!email) errors.email = required;
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = "ایمیل معتبر نیست.";

  if (!facultyId) errors.facultyId = "دانشکده را انتخاب کنید.";
  if (!departmentId) errors.departmentId = "گروه آموزشی را انتخاب کنید.";
  return errors;
}

export function validatePassword({ password, confirm }) {
  const errors = {};
  if (!password) errors.password = required;
  else if (password.length < 10) errors.password = "رمز عبور باید حداقل ۱۰ نویسه باشد.";
  else if (password.length > 128) errors.password = "رمز عبور خیلی طولانی است.";
  else if (!/[a-z\u0621-\u06CC]/i.test(password) || !/\d/.test(password)) {
    errors.password = "رمز عبور باید هم حرف و هم عدد داشته باشد.";
  }
  if (!errors.password && password !== confirm) errors.confirm = "تکرار رمز عبور برابر نیست.";
  return errors;
}