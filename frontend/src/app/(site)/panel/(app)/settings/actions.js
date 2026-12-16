"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { saveApprovalPolicy, saveLanguagePolicy } from "@/lib/api/settings";
import { can } from "@/lib/permissions";

// هر کسی می‌تواند مستقیم به Server Action درخواست بفرستد؛ پس دسترسی همین‌جا هم چک می‌شود
async function allowed() {
  const me = await getMe();
  return Boolean(me && can(me, "settings.manage"));
}

const DENIED = { ok: false, message: "شما اجازه‌ی تغییر این تنظیم را ندارید." };

export async function updateLanguagePolicy(prevState, formData) {
  if (!(await allowed())) return DENIED;

  const requireEn = formData.get("requireEn") === "on";
  try {
    await saveLanguagePolicy({ requiredForPublish: requireEn ? ["fa", "en"] : ["fa"] });
  } catch (err) {
    return { ok: false, message: err.message };
  }

  revalidatePath("/panel/settings");
  return { ok: true, message: "تنظیمات ذخیره شد." };
}

export async function updateApprovalPolicy(prevState, formData) {
  if (!(await allowed())) return DENIED;

  await saveApprovalPolicy({ requireApproval: formData.get("requireApproval") === "on" });
  revalidatePath("/panel/settings");
  revalidatePath("/panel/profile");
  return { ok: true, message: "تنظیمات ذخیره شد." };
}