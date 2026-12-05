"use server";

import { getMe } from "@/lib/api/session";
import { saveDraft } from "@/lib/api/draft";
import { can } from "@/lib/permissions";

export async function saveProfileDraft(document, revision) {
  // کنترل دسترسی اینجا هم تکرار می‌شود، نه فقط در صفحه
  const me = await getMe();
  if (!me || !can(me, "profile.update.own")) {
    return { ok: false, message: "شما اجازه‌ی ویرایش این پروفایل را ندارید." };
  }

  // بررسی حداقلی ساختار (بک‌اند واقعی با Pydantic کامل اعتبارسنجی می‌کند)
  if (!document || typeof document !== "object" || !Array.isArray(document.menus)) {
    return { ok: false, message: "ساختار سند نامعتبر است." };
  }

  try {
    const { revision: next, savedAt } = await saveDraft(document, revision);
    return { ok: true, revision: next, savedAt };
  } catch (err) {
    if (err.code === "revision_conflict") {
      return { ok: false, message: "پیش‌نویس جای دیگری تغییر کرده است. صفحه را رفرش کن." };
    }
    return { ok: false, message: "ذخیره نشد. دوباره تلاش کن." };
  }
}