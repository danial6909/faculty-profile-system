"use server";

import { getMe } from "@/lib/api/session";
import { getDraft, saveDraft, submitDraft, listVersions, restoreVersion } from "@/lib/api/draft";
import { can } from "@/lib/permissions";
import { AREAS, blockedAreas } from "@/lib/profile/areas";

const DENIED = { ok: false, message: "شما اجازه‌ی ویرایش این پروفایل را ندارید." };

// کنترل دسترسی در هر اکشن تکرار می‌شود (هر کسی می‌تواند مستقیم به Server Action درخواست بفرستد).
// اگر کاربر هیچ بخشی از پروفایل را نتواند ویرایش کند null، وگرنه تابع پرسش دسترسی را می‌دهد.
async function getAccess() {
  const me = await getMe();
  if (!me) return null;
  const has = (code) => can(me, code);
  const any = Object.values(AREAS).some((area) => has(area.code));
  const all = Object.values(AREAS).every((area) => has(area.code));
  return any ? { has, all } : null;
}

const isDocument = (doc) => doc && typeof doc === "object" && Array.isArray(doc.menus);

// بخش‌هایی که نسبت به پیش‌نویس ذخیره‌شده تغییر کرده‌اند ولی اجازه‌شان نیست
async function blockedChanges(access, document) {
  const { document: current } = await getDraft();
  return blockedAreas(current, document, access.has);
}

const blockedMessage = (labels) => `ویرایش «${labels.join("، ")}» برای شما غیرفعال شده است.`;

export async function saveProfileDraft(document, revision) {
  const access = await getAccess();
  if (!access) return DENIED;
  // بررسی حداقلی ساختار (بک‌اند واقعی با Pydantic کامل اعتبارسنجی می‌کند)
  if (!isDocument(document)) return { ok: false, message: "ساختار سند نامعتبر است." };

  const blocked = await blockedChanges(access, document);
  if (blocked.length > 0) return { ok: false, message: blockedMessage(blocked) };

  try {
    const result = await saveDraft(document, revision);
    return { ok: true, ...result };
  } catch (err) {
    if (err.code === "revision_conflict") {
      return { ok: false, message: "پیش‌نویس جای دیگری تغییر کرده است. صفحه را رفرش کن." };
    }
    return { ok: false, message: "ذخیره نشد. دوباره تلاش کن." };
  }
}

// ذخیره‌ی خودکار پیش‌نویس + انتشار در یک مرحله
export async function submitProfile(document, revision, note) {
  const access = await getAccess();
  if (!access) return DENIED;
  if (!isDocument(document)) return { ok: false, message: "ساختار سند نامعتبر است." };

  const blocked = await blockedChanges(access, document);
  if (blocked.length > 0) return { ok: false, message: blockedMessage(blocked) };

  let saved;
  try {
    saved = await saveDraft(document, revision);
  } catch (err) {
    if (err.code === "revision_conflict") {
      return { ok: false, message: "پیش‌نویس جای دیگری تغییر کرده است. صفحه را رفرش کن." };
    }
    return { ok: false, message: "ذخیره نشد. دوباره تلاش کن." };
  }

  const result = await submitDraft(typeof note === "string" ? note.slice(0, 500) : "");
  if (!result.ok) {
    return {
      ok: false,
      message: "انتشار انجام نشد؛ بعضی بخش‌های الزامی کامل نیستند.",
      issues: result.issues,
      revision: saved.revision,
    };
  }

  return {
    ok: true,
    status: result.status,
    versionNo: result.versionNo,
    revision: saved.revision,
    versions: await listVersions(),
  };
}

export async function restoreProfileVersion(versionId) {
  const access = await getAccess();
  if (!access) return DENIED;
  // بازگردانی کل سند را عوض می‌کند؛ پس فقط برای کسی که همه‌ی بخش‌ها را می‌تواند ویرایش کند
  if (!access.all) {
    return { ok: false, message: "بازگردانی نسخه فقط برای کسی ممکن است که همه‌ی بخش‌های پروفایل برایش فعال است." };
  }
  try {
    const result = await restoreVersion(String(versionId));
    return { ok: true, ...result };
  } catch {
    return { ok: false, message: "بازگردانی انجام نشد." };
  }
}