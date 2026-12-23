"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { assignRole, revokeRole, setUserActive } from "@/lib/api/users";

const LOGIN = { ok: false, message: "ابتدا وارد شوید." };
const str = (v) => String(v ?? "");

// تغییر نقش‌ها روی منو و دسترسی همه اثر دارد: کل قاب پنل تازه می‌شود
function done(result) {
  if (result.ok) revalidatePath("/panel", "layout");
  return result;
}

export async function assignUserRole(values) {
  const me = await getMe();
  if (!me) return LOGIN;
  return done(
    await assignRole(me, {
      userId: str(values?.userId),
      roleId: str(values?.roleId),
      scopeType: str(values?.scopeType),
      scopeId: str(values?.scopeId),
    }),
  );
}

export async function revokeUserRole(values) {
  const me = await getMe();
  if (!me) return LOGIN;
  return done(
    await revokeRole(me, { userId: str(values?.userId), roleId: str(values?.roleId), scopeKey: str(values?.scopeKey) }),
  );
}

export async function toggleUser(userId, active) {
  const me = await getMe();
  if (!me) return LOGIN;
  return done(await setUserActive(me, str(userId), Boolean(active)));
}