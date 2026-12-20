"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { setProfessorActive } from "@/lib/api/admin-professors";
import { createInvitation, revokeInvitation } from "@/lib/api/invitations";

const LOGIN = { ok: false, message: "ابتدا وارد شوید." };

export async function toggleProfessor(slug, active) {
  const me = await getMe();
  if (!me) return LOGIN;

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

export async function inviteProfessor(values) {
  const me = await getMe();
  if (!me) return LOGIN;

  const result = await createInvitation(me, values);
  if (!result.ok) return result;

  // آدرس کامل لینک از روی همین درخواست ساخته می‌شود (بک‌اند واقعی از آدرس تنظیم‌شده‌ی سایت استفاده می‌کند)
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";

  revalidatePath("/panel/professors");
  revalidatePath("/panel");
  return { ok: true, link: `${proto}://${host}/invite/${result.token}`, email: result.item.email };
}

export async function cancelInvitation(id) {
  const me = await getMe();
  if (!me) return LOGIN;

  const result = await revokeInvitation(me, String(id));
  if (result.ok) revalidatePath("/panel/professors");
  return result;
}