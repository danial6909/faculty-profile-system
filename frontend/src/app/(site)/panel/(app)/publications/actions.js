"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { getDraft } from "@/lib/api/draft";
import { createPublication, updatePublication, deletePublication } from "@/lib/api/publications";
import { can } from "@/lib/permissions";

const PERM = "publications.manage.own";
const DENIED = { ok: false, errors: {}, message: "شما اجازه‌ی مدیریت مقالات را ندارید." };

// دسترسی در هر اکشن دوباره چک می‌شود؛ هر کسی می‌تواند مستقیم به Server Action درخواست بفرستد
async function allowed() {
  const me = await getMe();
  return Boolean(me && can(me, PERM));
}

// نام نویسنده‌ی اصلی: نام انگلیسی استاد (در مقالات معمولاً لاتین است)، وگرنه فارسی
async function ownerName() {
  const { document } = await getDraft();
  const name = document.identity.fullName;
  return (name.en || name.fa).trim();
}

function refresh() {
  revalidatePath("/panel/publications");
  revalidatePath("/panel/profile"); // آمار و بلوک مقالات پروفایل
}

export async function savePublication(id, values) {
  if (!(await allowed())) return DENIED;
  if (!values || typeof values !== "object") return { ok: false, errors: {}, message: "داده‌ی نامعتبر." };

  const result = id ? await updatePublication(String(id), values) : await createPublication(values, await ownerName());
  if (result.ok) refresh();
    return result.ok
    ? { ok: true, pending: Boolean(result.pending) }
    : { ok: false, errors: result.errors ?? {}, message: result.message };
}

export async function removePublication(id) {
  if (!(await allowed())) return DENIED;
  const result = await deletePublication(String(id));
  if (result.ok) refresh();
  return result;
}