// بررسی سمت UI: آیا کاربر این permission را (در هر محدوده‌ای) دارد؟
// توجه: اجرای واقعی کنترل دسترسی با بک‌اند است؛ این فقط برای نمایش منو/صفحه است.
export function can(me, code) {
  return Boolean(me?.permissions?.some((p) => p.code === code));
}

// permission در محدوده‌ی مشخص: GLOBAL یا همان دانشکده/گروه
export function canIn(me, code, { facultyId, departmentId } = {}) {
  return Boolean(
    me?.permissions?.some(
      (p) =>
        p.code === code &&
        (p.scope?.type === "GLOBAL" ||
          (p.scope?.type === "FACULTY" && p.scope.id === facultyId) ||
          (p.scope?.type === "DEPARTMENT" && p.scope.id === departmentId)),
    ),
  );
}