// وضعیت فعال/غیرفعال اساتید (Mock). با بک‌اند: ستون professors.is_active
export function getProfAdminStore() {
  return (globalThis.__mockProfAdmin ??= { inactive: {} }); // { [slug]: true }
}