import { useLocale, useTranslations } from "next-intl";
import Counter from "./counter";

// کارت آمار روی خط مرز هیرو و صفحه. فقط آمار واقعی (null = نمایش داده نمی‌شود)
export default function ProfileStats({ profile }) {
  const tStat = useTranslations("ProfileGenerated");
  const tSide = useTranslations("ProfileSidebar");
  const locale = useLocale();
  const { stats, acceptingStudents } = profile;

  const cells = [
    { key: "articles", label: tStat("stat.articles"), value: stats.articlesCount },
    { key: "citations", label: tStat("stat.citations"), value: stats.citationsCount },
    { key: "hIndex", label: tStat("stat.hIndex"), value: stats.hIndex },
  ].filter((c) => c.value != null);

  const total = cells.length + (acceptingStudents.value ? 1 : 0);
  if (total === 0) return null;

  return (
    <div className="container-page relative z-10 -mt-20">
      <div
        className="profile-stats rise grid grid-cols-2 sm:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
        style={{ "--n": total, "--d": ".55s" }}
      >
        {cells.map((cell, i) => (
          <div key={cell.key} className={`px-6 py-2 sm:px-9 ${i > 0 ? "sm:border-s sm:border-[color:var(--line)]" : ""}`}>
            <p className="text-[13px] text-neutral-500">{cell.label}</p>
            <p className="text-4xl font-black leading-snug text-brand sm:text-5xl">
              <Counter key={cell.value} value={cell.value} locale={locale} />
            </p>
          </div>
        ))}

        {acceptingStudents.value && (
          <div className="col-span-2 px-6 py-2 sm:col-span-1 sm:border-s sm:border-[color:var(--line)] sm:px-9">
            {acceptingStudents.text && (
              <p className="line-clamp-2 text-[13px] text-neutral-500">{acceptingStudents.text}</p>
            )}
            <p className="mt-2 flex items-center gap-2.5 text-xl font-extrabold text-neutral-900">
              <i className="profile-pulse inline-block size-2.5 rounded-full bg-brand" aria-hidden="true" />
              {tSide("activeAdmission")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}