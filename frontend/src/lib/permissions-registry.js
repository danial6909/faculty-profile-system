// تنها منبع حقیقت برای permissionها. برای افزودن یا حذف یک دسترسی فقط همین‌جا را عوض کن.
// scopeTypes: این permission در چه نوع محدوده‌ای معنا دارد (مثلاً role.manage فقط سراسری)
// delegable: برای c3. مدیر دانشکده می‌تواند آن را برای استادان خودش اعطا یا سلب کند

export const SCOPE_TYPES = ["SELF", "GLOBAL", "FACULTY", "DEPARTMENT"];

export const SCOPE_LABELS = {
  SELF: "خود کاربر",
  GLOBAL: "سراسری",
  FACULTY: "دانشکده",
  DEPARTMENT: "گروه آموزشی",
};

export const PERMISSION_GROUPS = [
  { id: "own", label: "کار با پروفایل خود" },
  { id: "review", label: "بازبینی و تأیید" },
  { id: "people", label: "اساتید" },
  { id: "structure", label: "ساختار دانشگاه" },
  { id: "system", label: "سامانه" },
];

const ANY = ["GLOBAL", "FACULTY", "DEPARTMENT"];

export const PERMISSIONS = {
  "profile.identity.edit": {
    label: "ویرایش اطلاعات پایه و ظاهر",
    hint: "نام، سمت، خلاصه، تصویر، علایق، پذیرش دانشجو و رنگ صفحه",
    group: "own",
    scopeTypes: ["SELF"],
    delegable: true,
  },
  "profile.contact.edit": {
    label: "ویرایش اطلاعات تماس",
    hint: "ایمیل، تلفن، ساعات حضور و پیوندها",
    group: "own",
    scopeTypes: ["SELF"],
    delegable: true,
  },
  "profile.content.edit": {
    label: "ویرایش منوها و بلوک‌های محتوا",
    hint: "سوابق، دروس و منوهای اختصاصی",
    group: "own",
    scopeTypes: ["SELF"],
    delegable: true,
  },
  "publications.manage.own": {
    label: "مدیریت مقالات خود",
    group: "own",
    scopeTypes: ["SELF"],
    delegable: true,
  },
  "profile.approve": { label: "بازبینی و تأیید تغییرات پروفایل و مقالات", group: "review", scopeTypes: ANY },
  "professor.view": { label: "مشاهده‌ی فهرست و آمار اساتید", group: "people", scopeTypes: ANY },
  "professor.manage": { label: "دعوت، فعال و غیرفعال‌کردن استاد", group: "people", scopeTypes: ANY },
  "structure.faculty.manage": { label: "مدیریت دانشکده‌ها", group: "structure", scopeTypes: ["GLOBAL"] },
  "structure.department.manage": {
    label: "مدیریت گروه‌های آموزشی",
    group: "structure",
    scopeTypes: ["GLOBAL", "FACULTY"],
  },
  "role.manage": { label: "مدیریت نقش‌ها و کاربران", group: "system", scopeTypes: ["GLOBAL"] },
  "settings.manage": { label: "تنظیمات سامانه", group: "system", scopeTypes: ["GLOBAL"] },
};

export const PERMISSION_CODES = Object.keys(PERMISSIONS);