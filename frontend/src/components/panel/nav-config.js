// منوی پنل. requires = permissionی که کاربر باید داشته باشد (بدون requires = همه)
// group = عنوان بخش در ساید‌بار
export const NAV_ITEMS = [
  { href: "/panel", label: "داشبورد", icon: "dashboard", exact: true, group: "اصلی" },
    { href: "/panel/profile", label: "ویرایش پروفایل", icon: "profile", requiresAny: ["profile.identity.edit", "profile.contact.edit", "profile.content.edit"], group: "اصلی" },
  { href: "/panel/publications", label: "مقالات و انتشارات", icon: "publications", requires: "publications.manage.own", group: "اصلی" },
  { href: "/panel/review", label: "بازبینی تغییرات", icon: "review", requires: "profile.approve", group: "مدیریت" },
  { href: "/panel/professors", label: "اساتید", icon: "professors", requires: "professor.view", group: "مدیریت" },
  { href: "/panel/organization", label: "دانشکده‌ها و گروه‌ها", icon: "organization", requires: "structure.department.manage", group: "مدیریت" },
  { href: "/panel/users", label: "کاربران و نقش‌ها", icon: "users", requires: "role.manage", group: "مدیریت" },
  { href: "/panel/settings", label: "تنظیمات", icon: "settings", requires: "settings.manage", group: "مدیریت" },
];