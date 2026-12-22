import { redirect } from "next/navigation";
import { getMe } from "@/lib/api/session";
import { listRoles } from "@/lib/api/roles";
import { can } from "@/lib/permissions";
import RolesView from "@/components/panel/roles/roles-view";

export default async function RolesPage() {
  const me = await getMe();
  if (!me || !can(me, "role.manage")) redirect("/panel");

//   const roles = await listRoles(me);
  const roles = await listRoles(me);
console.log(roles); // در ترمینال سرور ببین

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-neutral-900">نقش‌ها و دسترسی‌ها</h1>
        <p className="mt-1.5 text-xs leading-6 text-neutral-500">
          نقش فقط یک برچسب است؛ دسترسی واقعی از فهرست permissionهای آن می‌آید.
        </p>
      </div>
      <RolesView roles={roles} />
    </div>
  );
}