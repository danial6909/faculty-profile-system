"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { deleteRole, duplicateRole, saveRole } from "@/lib/api/roles";

const LOGIN = { ok: false, message: "ابتدا وارد شوید." };

// تغییر نقش‌ها روی منوی همه‌ی کاربران اثر دارد، پس کل قاب پنل تازه می‌شود
function done(result) {
  if (result.ok) revalidatePath("/panel", "layout");
  return result;
}

export async function submitRole(values) {
  const me = await getMe();
  if (!me) return LOGIN;
  return done(await saveRole(me, values ?? {}));
}

export async function copyRole(id) {
  const me = await getMe();
  if (!me) return LOGIN;
  return done(await duplicateRole(me, String(id)));
}

export async function removeRole(id) {
  const me = await getMe();
  if (!me) return LOGIN;
  return done(await deleteRole(me, String(id)));
}