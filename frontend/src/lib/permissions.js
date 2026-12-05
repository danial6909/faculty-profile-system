// بررسی سمت UI: آیا کاربر این permission را (در هر محدوده‌ای) دارد؟
// توجه: اجرای واقعی کنترل دسترسی با بک‌اند است؛ این فقط برای نمایش منو/صفحه است.
export function can(me, code) {
  return Boolean(me?.permissions?.some((p) => p.code === code));
}