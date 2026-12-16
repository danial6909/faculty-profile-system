import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, Inbox } from "lucide-react";
import Card from "@/components/ui/card";
import { getMe } from "@/lib/api/session";
import { listReviewRequests } from "@/lib/api/review";
import { can } from "@/lib/permissions";

const dateFmt = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
});
const num = new Intl.NumberFormat("fa-IR");

export default async function ReviewListPage() {
  const me = await getMe();
  if (!me || !can(me, "profile.approve")) redirect("/panel");

  const requests = await listReviewRequests(me);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-extrabold text-neutral-900">
          بازبینی تغییرات
        </h1>
        <p className="mt-1.5 text-xs text-neutral-500">
          {requests.length > 0
            ? `${num.format(requests.length)} درخواست در انتظار بررسی`
            : "همه‌ی درخواست‌ها بررسی شده‌اند."}
        </p>
      </div>

      {requests.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center gap-3 py-10 text-neutral-400">
            <Inbox className="size-8" aria-hidden="true" />
            <p className="text-sm">درخواستی برای بازبینی وجود ندارد.</p>
          </div>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {requests.map((r) => (
            <li key={r.versionId}>
              <Link
                href={`/panel/review/${r.versionId}`}
                className="group flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card-hover"
              >
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-base font-bold text-neutral-900">
                    {r.professor.fullName}
                    <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-medium text-primary-800">
                      {r.kind === "publication"
                        ? r.isNew
                          ? "مقاله‌ی جدید"
                          : "ویرایش مقاله"
                        : "پروفایل"}
                    </span>
                  </p>
                  {r.kind === "publication" && (
                    <p
                      dir="auto"
                      className="mt-1 line-clamp-1 text-xs text-neutral-600"
                    >
                      {r.title}
                    </p>
                  )}
                  <p className="text-xs text-neutral-500">
                    {r.professor.faculty} · {r.professor.department}
                  </p>
                  {r.note && (
                    <p className="mt-2 line-clamp-2 text-xs leading-6 text-neutral-600">
                      «{r.note}»
                    </p>
                  )}
                </div>
                <div className="shrink-0 text-end text-xs text-neutral-500">
                  <p className="font-semibold text-amber-700">
                    {num.format(r.changesCount)} تغییر
                  </p>
                  <p className="mt-1">
                    {dateFmt.format(new Date(r.submittedAt))}
                  </p>
                </div>
                <ChevronLeft
                  className="size-4 shrink-0 text-neutral-400 transition-transform group-hover:-translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
