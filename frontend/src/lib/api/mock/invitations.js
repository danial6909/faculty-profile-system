// دعوت‌نامه‌ها (Mock). با بک‌اند: جدول invitations با ستون token_hash (نه خود توکن)
export function getInviteStore() {
  return (globalThis.__mockInvites ??= { seq: 0, items: [] });
}