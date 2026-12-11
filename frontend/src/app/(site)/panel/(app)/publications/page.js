import { redirect } from "next/navigation";
import { getMe } from "@/lib/api/session";
import { getDraft } from "@/lib/api/draft";
import { getPublicationYears, listPublications } from "@/lib/api/publications";
import { VENUE_TYPES } from "@/lib/publications/validate";
import { can } from "@/lib/permissions";
import PublicationsView from "@/components/panel/publications/publications-view";

const PAGE_SIZE = 8;
const first = (v) => (Array.isArray(v) ? v[0] : v);

export default async function PublicationsPage({ searchParams }) {
  const me = await getMe();
  if (!me || !can(me, "publications.manage.own")) redirect("/panel");

  // پارامترهای آدرس → فیلتر (مقدار نامعتبر به پیش‌فرض برمی‌گردد)
  const sp = await searchParams;
  const year = Number.parseInt(first(sp.year), 10);
  const type = first(sp.type);
  const filters = {
    q: (first(sp.q) ?? "").trim(),
    year: Number.isInteger(year) ? year : undefined,
    type: VENUE_TYPES.some((t) => t.value === type) ? type : undefined,
    page: Math.max(1, Number.parseInt(first(sp.page), 10) || 1),
  };

  const [result, years, draft] = await Promise.all([
    listPublications({ ...filters, pageSize: PAGE_SIZE }),
    getPublicationYears(),
    getDraft(),
  ]);

  const name = draft.document.identity.fullName;
  return <PublicationsView result={result} years={years} filters={filters} ownerName={(name.en || name.fa).trim()} />;
}