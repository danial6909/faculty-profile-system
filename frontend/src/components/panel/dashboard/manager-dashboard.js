import Link from "next/link";
import Card from "@/components/ui/card";
import StatCard from "./stat-card";
import ActivityFeed from "./activity-feed";
import BarChartCard from "./charts";

export default function ManagerDashboard({ data }) {
  const fa = new Intl.NumberFormat("fa-IR");
  const hasStatus = data.approvalStatus.some((s) => s.count > 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-neutral-900">داشبورد مدیریتی</h1>
        <p className="mt-1.5 text-xs text-neutral-500">
          {data.name} · محدوده: <b className="text-neutral-700">{data.scopeLabel}</b>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="درخواست‌های در انتظار"
          value={data.pendingRequests}
          tone={data.pendingRequests > 0 ? "warn" : "neutral"}
          href="/panel/review"
          hint={data.pendingRequests > 0 ? "رفتن به بازبینی" : "همه بررسی شده‌اند"}
        />
        <StatCard label="اساتید" value={data.totals.professors} />
        <StatCard label="مقالات ثبت‌شده" value={data.totals.articles} />
        <StatCard label="مجموع استنادات" value={data.totals.citations} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="اساتید به تفکیک دانشکده">
          <BarChartCard data={data.professorsByFaculty} xKey="name" unit="استاد" horizontal label="نمودار اساتید به تفکیک دانشکده" color="#0F2B48" />
        </Card>
        <Card title="وضعیت درخواست‌های تأیید">
          {hasStatus ? (
            <BarChartCard data={data.approvalStatus} xKey="name" unit="درخواست" label="نمودار وضعیت درخواست‌ها" color="#0D9488" />
          ) : (
            <p className="py-10 text-center text-xs text-neutral-400">هنوز درخواستی ثبت نشده است.</p>
          )}
        </Card>
        <Card title="مقالات ثبت‌شده به تفکیک سال" description="مقالاتِ اساتیدی که پنل فعال دارند.">
          {data.publicationsByYear.length === 0 ? (
            <p className="py-10 text-center text-xs text-neutral-400">داده‌ای در این محدوده نیست.</p>
          ) : (
            <BarChartCard data={data.publicationsByYear} xKey="year" unit="مقاله" label="نمودار مقالات به تفکیک سال" color="#D97706" />
          )}
        </Card>
        <Card title="فعالیت‌های اخیر">
          <ActivityFeed items={data.activity} />
        </Card>
      </div>

      <Card title="پروفایل‌های دارای پنل فعال" description="درصد تکمیل و وضعیت انتشار.">
        {data.managed.length === 0 ? (
          <p className="py-6 text-center text-xs text-neutral-400">استادی در این محدوده پنل فعال ندارد.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {data.managed.map((m) => (
              <li key={m.name} className="flex flex-wrap items-center gap-4 rounded-xl bg-neutral-50 p-3.5">
                <p className="min-w-0 flex-1 text-sm font-bold text-neutral-900">{m.name}</p>
                <div className="flex w-44 items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200">
                    <div className="h-full rounded-full bg-secondary-600" style={{ width: `${m.completion}%` }} />
                  </div>
                  <span className="text-xs text-neutral-600">{fa.format(m.completion)}٪</span>
                </div>
                <p className="text-xs text-neutral-500">{m.status}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {data.settings && (
        <Card
          title="سیاست‌های سامانه"
          actions={
            <Link href="/panel/settings" className="text-xs font-semibold text-primary-700 hover:underline">
              تغییر تنظیمات
            </Link>
          }
        >
          <ul className="grid grid-cols-1 gap-3 text-sm text-neutral-700 sm:grid-cols-2">
            <li className="rounded-xl bg-neutral-50 p-3.5">
              انتشار پروفایل: <b>{data.settings.requireApproval ? "پس از تأیید مدیر" : "مستقیم"}</b>
            </li>
            <li className="rounded-xl bg-neutral-50 p-3.5">
              زبان‌های الزامی برای انتشار: <b>{data.settings.requiredLocales.map((l) => (l === "fa" ? "فارسی" : "English")).join(" و ")}</b>
            </li>
          </ul>
        </Card>
      )}
    </div>
  );
}