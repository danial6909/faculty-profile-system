"use server";

import { revalidatePath } from "next/cache";
import { getMe } from "@/lib/api/session";
import { logSystemEvent } from "@/lib/api/audit";
import { deleteDepartment, deleteFaculty, saveDepartment, saveFaculty } from "@/lib/api/org";

const LOGIN = { ok: false, message: "ابتدا وارد شوید." };
const str = (v) => String(v ?? "");

// بعد از هر تغییر موفق: ثبت در فعالیت‌ها و تازه‌کردن صفحه‌ها
function finish(result, me, text, requires) {
  if (result.ok) {
    logSystemEvent({ actor: me.displayName, text, requires });
    revalidatePath("/panel/organization");
    revalidatePath("/panel");
  }
  return result;
}

export async function submitFaculty(values) {
  const me = await getMe();
  if (!me) return LOGIN;
  const result = await saveFaculty(me, { id: str(values.id) || undefined, fa: values.fa, en: values.en });
  const verb = values.id ? "را ویرایش کرد" : "را ایجاد کرد";
  return finish(result, me, `دانشکده‌ی «${result.item?.name.fa}» ${verb}`, "structure.faculty.manage");
}

export async function removeFaculty(id) {
  const me = await getMe();
  if (!me) return LOGIN;
  const result = await deleteFaculty(me, str(id));
  return finish(result, me, `دانشکده‌ی «${result.name}» را حذف کرد`, "structure.faculty.manage");
}

export async function submitDepartment(values) {
  const me = await getMe();
  if (!me) return LOGIN;
  const result = await saveDepartment(me, {
    id: str(values.id) || undefined,
    facultyId: str(values.facultyId),
    fa: values.fa,
    en: values.en,
  });
  const verb = values.id ? "را ویرایش کرد" : "را ایجاد کرد";
  return finish(result, me, `گروه «${result.item?.name.fa}» ${verb}`, "structure.department.manage");
}

export async function removeDepartment(id) {
  const me = await getMe();
  if (!me) return LOGIN;
  const result = await deleteDepartment(me, str(id));
  return finish(result, me, `گروه «${result.name}» را حذف کرد`, "structure.department.manage");
}