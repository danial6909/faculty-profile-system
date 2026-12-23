import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/api/session";
import { listUsers } from "@/lib/api/users";
import { can } from "@/lib/permissions";
import UsersView from "@/components/panel/users/users-view";

export default async function UsersPage() {
  const me = await getMe();
  if (!me || !can(me, "role.manage")) redirect("/panel");

  const data = await listUsers(me);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900">کاربران</h1>
          <p className="mt-1.5 text-xs leading-6 text-neutral-500">
            هر کاربر یک یا چند نقش دارد و هر نقش در یک محدوده‌ی مشخص (سراسری، دانشکده یا گروه) اعمال می‌شود.
          </p>
        </div>
        <Link href="/panel/users/roles" className="rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">
          مدیریت نقش‌ها
        </Link>
      </div>
      <UsersView data={data} />
    </div>
  );
}