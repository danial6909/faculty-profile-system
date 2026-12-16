"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { markNotificationsRead } from "@/lib/api/notifications";

// ids = آرایه‌ای از شناسه‌ها، یا null (همه). لایه‌ی API فقط اعلان‌های خود کاربر را تغییر می‌دهد.
export async function markRead(ids) {
  const me = await getMe();
  if (!me) return { ok: false };

  const list = Array.isArray(ids) ? ids.filter((id) => typeof id === "string").slice(0, 100) : null;
  await markNotificationsRead(me, list ? { ids: list } : { all: true });
  revalidatePath("/panel", "layout");
  return { ok: true };
}