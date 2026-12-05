"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { saveLanguagePolicy } from "@/lib/api/settings";
import { can } from "@/lib/permissions";

export async function updateLanguagePolicy(prevState, formData) {
  // دوباره چک می‌کنیم: هر کسی می‌تواند به Server Action درخواست بفرستد، حتی اگر دکمه را ندیده باشد
  const me = await getMe();
  if (!me || !can(me, "settings.manage")) {
    return { ok: false, message: "شما اجازه‌ی تغییر این تنظیم را ندارید." };
  }

  const requireEn = formData.get("requireEn") === "on";
  try {
    await saveLanguagePolicy({ requiredForPublish: requireEn ? ["fa", "en"] : ["fa"] });
  } catch (err) {
    return { ok: false, message: err.message };
  }

  revalidatePath("/panel/settings");
  return { ok: true, message: "تنظیمات ذخیره شد." };
}