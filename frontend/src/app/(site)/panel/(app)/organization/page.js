import { redirect } from "next/navigation";
import { getMe } from "@/lib/api/session";
import { listOrganization } from "@/lib/api/org";
import { can } from "@/lib/permissions";
import OrganizationView from "@/components/panel/organization/organization-view";

export default async function OrganizationPage() {
  const me = await getMe();
  if (!me || !can(me, "structure.department.manage")) redirect("/panel");

  const data = await listOrganization(me); // فقط دانشکده‌های داخل محدوده‌ی کاربر

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-neutral-900">دانشکده‌ها و گروه‌ها</h1>
        <p className="mt-1.5 text-xs text-neutral-500">ساختار سازمانی دانشگاه؛ اساتید و نقش‌ها به این ساختار وصل می‌شوند.</p>
      </div>
      <OrganizationView data={data} />
    </div>
  );
}