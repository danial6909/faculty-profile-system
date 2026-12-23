// با بک‌اند: جدول users. دو کاربر اضافه برای تست قواعد (دومین مدیر دانشکده و کاربر بدون نقش)
export function getUserStore() {
  return (globalThis.__mockUsers ??= {
    users: [
      { id: "u-prof", displayName: "دکتر علیرضا رضایی", email: "a-rezaei@example.ac.ir", active: true },
      { id: "u-dean", displayName: "دکتر مریم سلیمانی", email: "dean@example.ac.ir", active: true },
      { id: "u-admin", displayName: "مدیر سامانه", email: "admin@example.ac.ir", active: true },
      { id: "u-dean2", displayName: "دکتر سارا کاظمی", email: "s-kazemi@example.ac.ir", active: true },
      { id: "u-editor", displayName: "ویراستار محتوا", email: "editor@example.ac.ir", active: true },
    ],
  });
}