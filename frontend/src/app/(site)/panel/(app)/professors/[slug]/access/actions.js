"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { setProfessorPermission } from "@/lib/api/access";

export async function changeAccess({ slug, code, enabled }) {
  const me = await getMe();
  if (!me) return { ok: false, message: "ابتدا وارد شوید." };

  const result = await setProfessorPermission(me, {
    slug: String(slug ?? ""),
    code: String(code ?? ""),
    enabled: Boolean(enabled),
  });
  if (result.ok) revalidatePath("/panel", "layout"); // منو و دسترسی خود استاد هم عوض می‌شود
  return result;
}