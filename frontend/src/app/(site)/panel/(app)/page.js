import Card from "@/components/ui/card";
import { getMe } from "@/lib/api/session";
import { getDashboard } from "@/lib/api/dashboard";
import ProfessorDashboard from "@/components/panel/dashboard/professor-dashboard";
import ManagerDashboard from "@/components/panel/dashboard/manager-dashboard";

export default async function DashboardPage() {
  const me = await getMe();
  const data = await getDashboard(me); // خروجی بر اساس permissionهای کاربر؛ هیچ عددی در فرانت ثابت نیست

  if (data.kind === "professor") return <ProfessorDashboard data={data} />;
  if (data.kind === "manager") return <ManagerDashboard data={data} />;

  return (
    <Card title={`سلام، ${data.name}`}>
      <p className="text-sm text-neutral-500">برای حساب شما هنوز داشبوردی تعریف نشده است.</p>
    </Card>
  );
}