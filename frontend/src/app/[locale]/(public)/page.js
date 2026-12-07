import { getTranslations, setRequestLocale } from "next-intl/server";
import { getResearchFields, homeStats, formatNumber } from "@/lib/mock-professors";
import { getProfessors, getFaculties } from "@/lib/api/professors";
import FacultyExplorer from "@/components/faculty-explorer";

const PAGE_SIZE = 6;
const SORTS = ["citations", "articles", "name"];

// searchParams ممکن است آرایه باشد (?q=a&q=b)؛ فقط اولی را برمی‌داریم
const first = (v) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("homeTitle"),
    description: t("homeDescription"),
  };
}

export default async function HomePage({ params, searchParams }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // پارامترهای آدرس → فیلترها (مقادیر نامعتبر به پیش‌فرض برمی‌گردند)
  const sp = await searchParams;
  const sortParam = first(sp.sort);
  const filters = {
    q: (first(sp.q) ?? "").trim(),
    facultyId: first(sp.faculty) || undefined,
    sort: SORTS.includes(sortParam) ? sortParam : "citations",
    page: Math.max(1, Number.parseInt(first(sp.page), 10) || 1),
  };

  const [result, faculties] = await Promise.all([
    getProfessors({
      locale,
      q: filters.q,
      facultyId: filters.facultyId,
      sort: filters.sort,
      page: filters.page,
      pageSize: PAGE_SIZE,
    }),
    getFaculties(locale),
  ]);

  const researchFields = getResearchFields(locale);
  const stats = homeStats.map((s) => ({
    ...s,
    formattedValue: formatNumber(s.value, locale, { plus: s.plus }),
  }));

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: result.items.map((p, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Person",
        name: p.fullName,
        jobTitle: p.rank.label,
        affiliation: { "@type": "CollegeOrUniversity", name: p.faculty.name },
        url: p.url,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd).replace(/</g, "\\u003c") }}
      />
      <FacultyExplorer
        result={result}
        faculties={faculties}
        researchFields={researchFields}
        stats={stats}
        filters={filters}
      />
    </>
  );
}