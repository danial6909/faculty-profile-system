"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { setProfessorActive } from "@/lib/api/admin-professors";

export async function toggleProfessor(slug, active) {
  const me = await getMe();
  if (!me) return { ok: false, message: "ابتدا وارد شوید." };

  const result = await setProfessorActive(me, String(slug), Boolean(active));
  if (result.ok) {
    revalidatePath("/panel/professors");
    revalidatePath("/panel");
    revalidatePath("/"); // فهرست صفحه‌ی اصلی
    revalidatePath("/en");
    revalidatePath(`/professor/${slug}`);
    revalidatePath(`/en/professor/${slug}`);
    revalidatePath("/sitemap.xml");
  }

  return result;
}