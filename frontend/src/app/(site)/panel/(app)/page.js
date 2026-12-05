import Card from "@/components/ui/card";
import { getMe } from "@/lib/api/session";

export default async function DashboardPage() {
  const me = await getMe();

  return (
    <div className="flex flex-col gap-5">
      <Card title={`سلام، ${me.displayName}`} description="داشبورد واقعی (آمار، نمودار، فعالیت‌های اخیر) در فاز بعد ساخته می‌شود.">
        <p className="text-sm text-neutral-500">فعلاً هیچ آمار ساختگی نشان نمی‌دهیم.</p>
      </Card>

      <Card
        title="حساب شما (نمایش موقت برای یادگیری)"
        description="منوی کناری دقیقاً از همین permissionها ساخته می‌شود. نقش آزمایشی را بالای صفحه عوض کن و تغییر را ببین."
      >
        <ul className="mb-4 flex flex-wrap gap-2">
          {me.roles.map((role) => (
            <li key={role.id} className="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-800">
              {role.name}
              {role.scope.name ? ` — ${role.scope.name}` : ""}
            </li>
          ))}
        </ul>
        <ul dir="ltr" className="flex flex-wrap gap-1.5">
          {me.permissions.map((p) => (
            <li key={p.code} className="rounded bg-neutral-100 px-2 py-1 font-mono text-[11px] text-neutral-700">
              {p.code}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}