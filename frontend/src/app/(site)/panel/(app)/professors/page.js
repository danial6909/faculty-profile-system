import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/api/session";
import { listAdminProfessors } from "@/lib/api/admin-professors";
import { can } from "@/lib/permissions";
import Card from "@/components/ui/card";
import ToggleActive from "@/components/panel/professors/toggle-active";
import ProfessorFilters from "@/components/panel/professors/professor-filters";
import { getInviteOptions, listInvitations } from "@/lib/api/invitations";
import InviteProfessor from "@/components/panel/professors/invite-professor";
import InvitationList from "@/components/panel/professors/invitation-list";

const num = new Intl.NumberFormat("fa-IR");
const first = (v) => (Array.isArray(v) ? v[0] : v);

export default async function ProfessorsPage({ searchParams }) {
  const me = await getMe();
  if (!me || !can(me, "professor.view")) redirect("/panel");

  // آنچه از آدرس می‌آید قبل از استفاده اعتبارسنجی می‌شود
  const sp = await searchParams;
  const q = String(first(sp.q) ?? "").slice(0, 100);
  const faculty = String(first(sp.faculty) ?? "").slice(0, 60);
  const rawStatus = first(sp.status);
  const status =
    rawStatus === "active" || rawStatus === "inactive" ? rawStatus : "";
  const page = Math.max(1, Number.parseInt(first(sp.page), 10) || 1);

  const data = await listAdminProfessors(me, { q, faculty, status, page });
  const canInvite = can(me, "professor.manage");
  const [inviteOptions, invitations] = canInvite
    ? await Promise.all([getInviteOptions(me), listInvitations(me)])
    : [[], []];
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));

  const hrefFor = (p) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (faculty) params.set("faculty", faculty);
    if (status) params.set("status", status);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/panel/professors?${s}` : "/panel/professors";
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900">اساتید</h1>
          <p className="mt-1.5 text-xs text-neutral-500">
            {num.format(data.counts.all)} استاد در محدوده‌ی شما
            {data.counts.inactive > 0 && (
              <> · {num.format(data.counts.inactive)} غیرفعال</>
            )}
          </p>
        </div>
        {inviteOptions.length > 0 && (
          <InviteProfessor options={inviteOptions} />
        )}
      </div>

      <Card>
        <ProfessorFilters faculties={data.faculties} />
      </Card>

      <Card>
        {data.items.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-400">
            استادی با این فیلترها پیدا نشد.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-right text-xs text-neutral-500">
                  <th className="py-2.5 pe-3 font-medium">استاد</th>
                  <th className="px-3 font-medium">دانشکده / گروه</th>
                  <th className="px-3 font-medium">مقالات</th>
                  <th className="px-3 font-medium">تکمیل پروفایل</th>
                  <th className="px-3 font-medium">وضعیت</th>
                  <th className="ps-3 font-medium">
                    <span className="sr-only">عملیات</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((p) => (
                  <tr
                    key={p.slug}
                    className="border-b border-neutral-100 last:border-0"
                  >
                    <td className="py-3 pe-3">
                      <p className="font-bold text-neutral-900">{p.fullName}</p>
                      <p className="text-[11px] text-neutral-500">{p.rank}</p>
                    </td>
                    <td className="px-3 text-xs leading-6 text-neutral-600">
                      {p.faculty}
                      <br />
                      <span className="text-neutral-400">{p.department}</span>
                    </td>
                    <td className="px-3 text-neutral-700">
                      {num.format(p.articles)}
                    </td>
                    <td className="px-3">
                      {p.completion == null ? (
                        <span
                          className="text-xs text-neutral-300"
                          title="پنل این استاد هنوز فعال نشده است"
                        >
                          —
                        </span>
                      ) : (
                        <div className="flex w-32 items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200">
                            <div
                              className="h-full rounded-full bg-secondary-600"
                              style={{ width: `${p.completion}%` }}
                            />
                          </div>
                          <span className="text-xs text-neutral-600">
                            {num.format(p.completion)}٪
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          p.active
                            ? "bg-secondary-50 text-secondary-800"
                            : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {p.active ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="ps-3">
                      <div className="flex items-center justify-end gap-3">
                        {p.active && (
                          <Link
                            href={`/professor/${p.slug}`}
                            target="_blank"
                            className="text-xs text-primary-700 hover:underline"
                          >
                            صفحه‌ی عمومی
                          </Link>
                        )}
                        {p.canManage && (
                          <Link
                            href={`/panel/professors/${p.slug}/access`}
                            className="text-xs text-primary-700 hover:underline"
                          >
                            دسترسی‌ها
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <nav
            aria-label="صفحه‌بندی"
            className="mt-4 flex items-center justify-center gap-1"
          >
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={hrefFor(n)}
                aria-current={n === data.page ? "page" : undefined}
                className={`grid size-9 place-items-center rounded-full text-xs font-semibold ${
                  n === data.page
                    ? "bg-primary-900 text-white"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                {num.format(n)}
              </Link>
            ))}
          </nav>
        )}
      </Card>
      {invitations.length > 0 && (
        <Card title="دعوت‌نامه‌ها">
          <InvitationList items={invitations} />
        </Card>
      )}
    </div>
  );
}
