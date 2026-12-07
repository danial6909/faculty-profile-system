import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Award, BookOpen, Quote, LineChart, CalendarClock } from "lucide-react";
import CopyLinkButton from "./copy-link-button";
import Editable from "./editing/editable";
import { formatNumber } from "@/lib/format";

export default function ProfileHero({ profile }) {
  const t = useTranslations("ProfileHero");
  const tStat = useTranslations("ProfileGenerated");
  const locale = useLocale();
  const { identity, stats } = profile;

  // فقط آمار واقعی (null = مخفی)
  const statCards = [
    { key: "articles", icon: BookOpen, label: tStat("stat.articles"), value: stats.articlesCount },
    { key: "citations", icon: Quote, label: tStat("stat.citations"), value: stats.citationsCount },
    { key: "hIndex", icon: LineChart, label: tStat("stat.hIndex"), value: stats.hIndex },
  ].filter((s) => s.value != null);

  return (
    // bg-brand: رنگ صفحه از تم استاد می‌آید (قبلاً bg-primary-900 ثابت بود)
    <div className="bg-brand text-white">
      <div className="container-page py-5 sm:pb-8">
        <nav
          aria-label={t("breadcrumbFaculties")}
          className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-300"
        >
          <Link href="/" className="transition-colors hover:text-white">
            {t("breadcrumbFaculties")}
          </Link>
          <span className="opacity-60">›</span>
          <Link href={`/?faculty=${identity.faculty.id}`} className="transition-colors hover:text-white">
            {identity.faculty.name}
          </Link>
          <span className="opacity-60">›</span>
          <span>{identity.department.name}</span>
          <span className="opacity-60">›</span>
          <span className="font-semibold text-white">{t("breadcrumbProfileOf", { name: identity.fullName })}</span>
        </nav>

        <div className="mt-5 flex flex-col items-center gap-5 lg:flex-row lg:items-start lg:gap-10">
          <div className="flex w-full shrink-0 flex-col items-center gap-2.5 lg:w-64">
            {identity.avatarUrl ? (
              <Image
                src={identity.avatarUrl}
                alt={identity.fullName}
                width={240}
                height={240}
                priority
                className="size-28 rounded-full object-cover shadow-xl shadow-black/30 ring-4 ring-white/40 sm:size-32 lg:size-40"
              />
            ) : (
              <div className="size-28 rounded-full bg-white/10 ring-4 ring-white/40 sm:size-32 lg:size-40" />
            )}

            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-tertiary-100 py-0.5 pe-3 ps-1 text-xs font-bold text-tertiary-950">
              <span className="grid size-5 place-items-center rounded-full bg-tertiary-500 text-white">
                <Award className="size-3" />
              </span>
              {identity.rank.label}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-white">{identity.faculty.name}</span>
              <span className="opacity-60">·</span>
              <span className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-white">{identity.department.name}</span>
              {/* در سایت عمومی null = مخفی؛ در پنل "" = کادر ویرایش */}
              {identity.positionTitle != null && (
                <>
                  <span className="opacity-60">·</span>
                  <Editable
                    className="rounded-lg bg-secondary-200 px-2.5 py-1 font-semibold text-secondary-900"
                    value={identity.positionTitle}
                    target={{ path: ["identity", "positionTitle"] }}
                    placeholder={locale === "en" ? "Job title (optional)" : "عنوان سازمانی (اختیاری)"}
                  />
                </>
              )}
            </div>

            <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
              <Editable
                value={identity.fullName}
                target={{ path: ["identity", "fullName"] }}
                placeholder={locale === "en" ? "Full name" : "نام و نام خانوادگی"}
              />
            </h1>

            {identity.summary != null && (
              <Editable
                as="p"
                multiline
                className="mt-2 block max-w-3xl text-sm leading-7 text-white/80 sm:text-base"
                value={identity.summary}
                target={{ path: ["identity", "summary"] }}
                placeholder={locale === "en" ? "Short introduction (optional)" : "معرفی کوتاه (اختیاری)"}
              />
            )}

            {statCards.length > 0 && (
              <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {statCards.map(({ key, icon: Icon, label, value }) => (
                  <div key={key} className="rounded-xl bg-white/10 p-3.5">
                    <dt className="flex items-center gap-1.5 text-[11px] text-white/70">
                      <Icon className="size-3.5 shrink-0" />
                      {label}
                    </dt>
                    <dd className="mt-1.5 text-2xl font-extrabold leading-none text-white sm:text-3xl">
                      {formatNumber(value, locale)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="#contact-form"
                className="inline-flex items-center gap-2 rounded-xl bg-secondary-700 px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-secondary-600"
              >
                <CalendarClock className="size-3.5" />
                {t("scheduleMeeting")}
              </a>
              <CopyLinkButton tone="dark" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}