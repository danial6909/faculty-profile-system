"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { saveApprovalPolicy, saveLanguagePolicy } from "@/lib/api/settings";
import { logSystemEvent } from "@/lib/api/audit";
import { can } from "@/lib/permissions";

const DENIED = { ok: false, message: "شما اجازه‌ی تغییر این تنظیم را ندارید." };

// هر کسی می‌تواند مستقیم به Server Action درخواست بفرستد؛ پس دسترسی همین‌جا هم چک می‌شود.
// اگر اجازه داشت خود کاربر را برمی‌گرداند (برای ثبت نامش در فعالیت‌ها)، وگرنه null.
async function getAllowedUser() {
  const me = await getMe();
  return me && can(me, "settings.manage") ? me : null;
}

export async function updateLanguagePolicy(prevState, formData) {
  const me = await getAllowedUser();
  if (!me) return DENIED;

  const requireEn = formData.get("requireEn") === "on";
  try {
    await saveLanguagePolicy({ requiredForPublish: requireEn ? ["fa", "en"] : ["fa"] });
  } catch (err) {
    return { ok: false, message: err.message };
  }

  logSystemEvent({ actor: me.displayName, text: "سیاست زبان محتوا را تغییر داد" });
  revalidatePath("/panel/settings");
  revalidatePath("/panel");
  return { ok: true, message: "تنظیمات ذخیره شد." };
}

export async function updateApprovalPolicy(prevState, formData) {
  const me = await getAllowedUser();
  if (!me) return DENIED;

  await saveApprovalPolicy({ requireApproval: formData.get("requireApproval") === "on" });

  logSystemEvent({ actor: me.displayName, text: "تنظیم انتشار پس از تأیید را تغییر داد" });
  revalidatePath("/panel/settings");
  revalidatePath("/panel/profile");
  revalidatePath("/panel");
  return { ok: true, message: "تنظیمات ذخیره شد." };
}