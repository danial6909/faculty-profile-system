import { createMockDocument } from "@/lib/api/mock/draft";

// Storeهایی که هر بار با getXxx() خوانده می‌شوند: حذف کلید کافی است
const LAZY_STORES = [
  "__mockOrg",
  "__mockRoles",
  "__mockUsers",
  "__mockOverrides",
  "__mockInvites",
  "__mockProfAdmin",
  "__mockPubStore",
];

export function resetMocks() {
  for (const key of LAZY_STORES) delete globalThis[key];

  // این‌ها هنگام import در یک const نگه داشته می‌شوند، پس باید درجا خالی شوند
  const audit = globalThis.__mockAudit;
  if (audit) {
    audit.items.length = 0;
    audit.seq = 0;
  }

  const profile = globalThis.__mockProfileStore;
  if (profile) {
    Object.assign(profile, { revision: 1, document: createMockDocument(), versions: [], seq: 0, published: null });
  }

  const notifications = globalThis.__mockNotifications;
  if (notifications) {
    notifications.items = [];
    notifications.seq = 0;
  }

  // سیاست‌ها هر بار از globalThis خوانده می‌شوند و جایگزین می‌شوند
  globalThis.__mockApproval = { requireApproval: false };
  globalThis.__mockLanguagePolicy = {
    supportedLocales: ["fa", "en"],
    defaultLocale: "fa",
    requiredForPublish: ["fa"],
  };
}