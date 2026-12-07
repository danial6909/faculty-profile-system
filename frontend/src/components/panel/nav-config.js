// منوی پنل. requires = permissionی که کاربر باید داشته باشد (بدون requires = همه)
export const NAV_ITEMS = [
  { href: "/panel", label: "داشبورد", icon: "dashboard", exact: true },
  { href: "/panel/profile", label: "ویرایش پروفایل", icon: "profile", requires: "profile.update.own" },
  { href: "/panel/publications", label: "مقالات و انتشارات", icon: "publications", requires: "publications.manage.own" },
  { href: "/panel/review", label: "بازبینی تغییرات", icon: "review", requires: "profile.approve" },
  { href: "/panel/professors", label: "اساتید", icon: "professors", requires: "professor.view" },
  { href: "/panel/organization", label: "دانشکده‌ها و گروه‌ها", icon: "organization", requires: "org.manage" },
  { href: "/panel/users", label: "کاربران و نقش‌ها", icon: "users", requires: "role.manage" },
  { href: "/panel/settings", label: "تنظیمات", icon: "settings", requires: "settings.manage" },
];