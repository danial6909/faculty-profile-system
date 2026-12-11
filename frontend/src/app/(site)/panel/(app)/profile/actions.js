"use server";

import { getMe } from "@/lib/api/session";
import { saveDraft, submitDraft, listVersions, restoreVersion } from "@/lib/api/draft";
import { can } from "@/lib/permissions";

const DENIED = { ok: false, message: "شما اجازه‌ی ویرایش این پروفایل را ندارید." };

// کنترل دسترسی در هر اکشن تکرار می‌شود (هر کسی می‌تواند مستقیم به Server Action درخواست بفرستد)
async function allowed() {
  const me = await getMe();
  return Boolean(me && can(me, "profile.update.own"));
}

const isDocument = (doc) => doc && typeof doc === "object" && Array.isArray(doc.menus);

export async function saveProfileDraft(document, revision) {
  if (!(await allowed())) return DENIED;
  // بررسی حداقلی ساختار (بک‌اند واقعی با Pydantic کامل اعتبارسنجی می‌کند)
  if (!isDocument(document)) return { ok: false, message: "ساختار سند نامعتبر است." };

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
  if (!(await allowed())) return DENIED;
  if (!isDocument(document)) return { ok: false, message: "ساختار سند نامعتبر است." };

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
  if (!(await allowed())) return DENIED;
  try {
    const result = await restoreVersion(String(versionId));
    return { ok: true, ...result };
  } catch {
    return { ok: false, message: "بازگردانی انجام نشد." };
  }
}