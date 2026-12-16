"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { decideRequest } from "@/lib/api/review";
import { can } from "@/lib/permissions";

export async function decideReview(versionId, decision, note) {
  // دسترسی همین‌جا هم چک می‌شود؛ محدوده‌ی دانشکده را لایه‌ی API چک می‌کند
  const me = await getMe();
  if (!me || !can(me, "profile.approve")) return { ok: false, message: "شما اجازه‌ی بازبینی ندارید." };

  const result = await decideRequest(me, String(versionId), String(decision), note);
  if (result.ok) {
    revalidatePath("/panel/review");
    revalidatePath("/panel/profile");
  }
  return result;
}