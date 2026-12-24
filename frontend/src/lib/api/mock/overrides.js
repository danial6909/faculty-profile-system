// با بک‌اند: جدول permission_overrides (professor_id, code, effect: grant|deny, created_by)
export function getOverrideStore() {
  return (globalThis.__mockOverrides ??= { byProfessor: {} }); // { [slug]: { [code]: "grant" | "deny" } }
}