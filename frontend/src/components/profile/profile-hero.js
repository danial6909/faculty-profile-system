import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import {
  BadgeCheck,
  Award,
  Handshake,
  BookOpen,
  Quote,
  LineChart,
  Download,
  CalendarClock,
} from "lucide-react";
import CopyLinkButton from "./copy-link-button";

const STAT_ICONS = { handshake: Handshake, book: BookOpen, quote: Quote, chart: LineChart };
// یادداشتِ زیر این دو کارت با رنگ تأکیدی (مینتی) نمایش داده می‌شود
const ACCENT_NOTE_ICONS = new Set(["quote", "chart"]);

export default async function ProfileHero({ professor }) {
  const t = await getTranslations("ProfileHero");

  const showEnglishRank = professor.academicRank !== professor.academicRankEn;

  return (
    <div className="bg-primary-900 text-white">
      <div className="container-page py-5 sm:pb-8">
        {/* ---- breadcrumb ---- */}
        <nav
          aria-label={t("breadcrumbFaculties")}
          className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400"
        >
          <Link href="/" className="transition-colors hover:text-white">
            {t("breadcrumbFaculties")}
          </Link>
          <span className="text-neutral-500">›</span>
          <Link href="/" className="transition-colors hover:text-white">
            {professor.department}
          </Link>
          <span className="text-neutral-500">›</span>
          <Link href="/" className="transition-colors hover:text-white">
            {professor.group}
          </Link>
          <span className="text-neutral-500">›</span>
          <span className="font-semibold text-white">
            {t("breadcrumbProfileOf", { name: professor.fullName })}
          </span>
        </nav>

        {/* آواتار در ابتدای ردیف (سمت راست در فارسی)، محتوا کنارش */}
        <div className="mt-5 flex flex-col items-center gap-5 lg:flex-row lg:items-start lg:gap-10">
          {/* ================= ستون آواتار ================= */}
          <div className="flex w-full shrink-0 flex-col items-center gap-2.5 lg:w-64">
            <div className="relative">
              <Image
                src={professor.avatarUrl}
                alt={professor.fullName}
                width={240}
                height={240}
                priority
                className="size-28 rounded-full object-cover shadow-xl shadow-black/30 ring-4 ring-primary-200 sm:size-32 lg:size-40"
              />
              <span className="absolute -bottom-2.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-secondary-700 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                <BadgeCheck className="size-3.5" />
                {t("verified")}
              </span>
            </div>

            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-tertiary-100 py-0.5 pe-3 ps-1 text-xs font-bold text-tertiary-950">
              <span className="grid size-5 place-items-center rounded-full bg-tertiary-500 text-white">
                <Award className="size-3" />
              </span>
              {professor.academicRank}
              {showEnglishRank && ` (${professor.academicRankEn})`}
            </span>

            <p className="text-center text-[11px] text-neutral-400">
              {t("gradeLine", { grade: professor.academicGrade })}
              {professor.academyMember && (
                <>
                  <span className="mx-1.5">·</span>
                  {t("academyMember")}
                </>
              )}
            </p>
          </div>

          {/* ================= ستون محتوا ================= */}
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-white">
                {professor.department}
              </span>
              <span className="text-neutral-500">·</span>
              <span className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-white">
                {professor.group}
              </span>
              <span className="text-neutral-500">·</span>
              <span className="rounded-lg bg-secondary-200 px-2.5 py-1 font-semibold text-secondary-900">
                {professor.positionChip}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
              {professor.fullName}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-primary-200 sm:text-base">
              {professor.summary}
            </p>

            {/* ---- آمار ---- */}
            <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {professor.heroStats.map((stat) => {
                const Icon = STAT_ICONS[stat.icon] ?? BookOpen;
                const accent = ACCENT_NOTE_ICONS.has(stat.icon);
                return (
                  <div key={stat.label} className="rounded-xl bg-white/10 p-3.5">
                    <dt className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                      <Icon className="size-3.5 shrink-0" />
                      {stat.label}
                    </dt>
                    <dd className="mt-1.5 text-2xl font-extrabold leading-none text-white sm:text-3xl">
                      {stat.value}
                    </dd>
                    <dd
                      className={`mt-2 text-[11px] font-semibold ${
                        accent ? "text-secondary-300" : "text-neutral-200"
                      }`}
                    >
                      {stat.note}
                    </dd>
                  </div>
                );
              })}
            </dl>

            {/* ---- اکشن‌ها ---- */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="#contact-form"
                className="inline-flex items-center gap-2 rounded-xl bg-secondary-700 px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-secondary-600"
              >
                <CalendarClock className="size-3.5" />
                {t("scheduleMeeting")}
              </a>
              <a
                href={professor.resumeUrl}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-white/15"
              >
                <Download className="size-3.5" />
                {t("downloadResume")}
              </a>
              <CopyLinkButton tone="dark" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
