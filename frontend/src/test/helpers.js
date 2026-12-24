// Mockها روی globalThis هستند؛ بین تست‌ها باید به حالت اول برگردند
const LAZY_STORES = [
  "__mockOrg",
  "__mockRoles",
  "__mockUsers",
  "__mockOverrides",
  "__mockInvites",
  "__mockProfAdmin",
];

export function resetMocks() {
  for (const key of LAZY_STORES) delete globalThis[key];

  // audit.js مرجع store را هنگام import نگه می‌دارد، پس به‌جای حذف، خالی‌اش می‌کنیم
  const audit = globalThis.__mockAudit;
  if (audit) {
    audit.items.length = 0;
    audit.seq = 0;
  }
}