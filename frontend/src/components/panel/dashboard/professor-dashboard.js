import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Card from "@/components/ui/card";
import StatCard from "./stat-card";
import CompletionRing from "./completion-ring";
import ActivityFeed from "./activity-feed";
import BarChartCard from "./charts";

const REQUEST = {
  pending_approval: "در انتظار تأیید مدیر",
  changes_requested: "مدیر درخواست اصلاح داده است",
  rejected: "درخواست ردشده",
};

// مقصد پیشنهاد را در آدرس می‌گذارد تا ویرایشگر مستقیم به همان بخش برود
function focusHref(s) {
  const t = s.target;
  if (!t) return "/panel/publications"; // مقالات در بخش خودشان ثبت می‌شوند
  const params = new URLSearchParams({ go: t.area });
  if (t.menuKey) params.set("menu", t.menuKey);
  if (t.blockId) params.set("block", t.blockId);
  if (s.locale) params.set("lang", s.locale);
  return `/panel/profile?${params}`;
}

export default function ProfessorDashboard({ data }) {
  const { completion, profile, publications } = data;
  const fa = new Intl.NumberFormat("fa-IR");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-neutral-900">سلام، {data.name}</h1>
        <p className="mt-1.5 text-xs text-neutral-500">خلاصه‌ی وضعیت پروفایل و مقالات شما.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card
          title="تکمیل پروفایل"
          actions={
            <Link href="/panel/profile" className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline">
              ویرایش پروفایل
              <ArrowLeft className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="flex flex-col items-center gap-2">
              <CompletionRing percent={completion.percent} />
              <p className="text-[11px] text-neutral-500">
                فارسی {fa.format(completion.locales.fa.percent)}٪ · English {fa.format(completion.locales.en.percent)}٪
              </p>
            </div>
            <div className="min-w-0 flex-1">
              {completion.suggestions.length === 0 ? (
                <p className="text-sm font-medium text-secondary-700">پروفایل شما کامل است. آفرین!</p>
              ) : (
                <>
                  <p className="mb-2 text-xs font-semibold text-neutral-700">برای افزایش درصد:</p>
                  <ul className="flex flex-col gap-2">
                    {completion.suggestions.map((s, i) => (
                      <li key={i}>
                        <Link
                          href={focusHref(s)}
                          className="group flex items-start justify-between gap-2 rounded-xl bg-neutral-50 px-3.5 py-2.5 text-xs leading-6 text-neutral-700 transition-colors hover:bg-primary-50"
                        >
                          {s.message}
                          <ArrowLeft className="mt-1.5 size-3 shrink-0 text-neutral-400 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </Card>

        <Card title="وضعیت پروفایل">
          <p className="text-sm text-neutral-700">
            {profile.publishedNo != null ? (
              <>
                نسخه‌ی منتشرشده: <b>{fa.format(profile.publishedNo)}</b>
              </>
            ) : (
              "هنوز منتشر نشده است."
            )}
          </p>
          {profile.request && (
            <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-6 text-amber-900">
              <p className="font-bold">{REQUEST[profile.request.status]}</p>
              {profile.request.reviewNote && <p className="mt-1">توضیح مدیر: {profile.request.reviewNote}</p>}
            </div>
          )}
          <Link href="/panel/profile" className="mt-4 inline-block text-xs font-semibold text-primary-700 hover:underline">
            رفتن به ویرایشگر
          </Link>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="مقالات منتشرشده" value={publications.total} href="/panel/publications" />
        <StatCard label="مجموع استنادات" value={publications.citations} hint={publications.citations == null ? "هنوز ثبت نشده" : undefined} />
        <StatCard
          label="در انتظار تأیید"
          value={publications.pending}
          tone={publications.pending > 0 ? "warn" : "neutral"}
          href="/panel/publications"
          hint="مقالات"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="مقالات به تفکیک سال">
          {publications.byYear.length === 0 ? (
            <p className="py-8 text-center text-xs text-neutral-400">هنوز مقاله‌ای منتشر نشده است.</p>
          ) : (
            <BarChartCard data={publications.byYear} xKey="year" unit="مقاله" label="نمودار مقالات به تفکیک سال" />
          )}
        </Card>
        <Card title="فعالیت‌های اخیر">
          <ActivityFeed items={data.activity} />
        </Card>
      </div>
    </div>
  );
}