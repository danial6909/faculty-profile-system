import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { CalendarClock } from "lucide-react";
import CopyLinkButton from "./copy-link-button";
import Editable from "./editing/editable";
import { initialsOf } from "@/lib/format";
import AvatarEdit from "./editing/avatar-edit";

export default function ProfileHero({ profile }) {
  const t = useTranslations("ProfileHero");
  const tSide = useTranslations("ProfileSidebar");
  const locale = useLocale();
  const { identity, acceptingStudents } = profile;

  return (
    <header className="profile-hero overflow-hidden rounded-b-[36px] pb-32 pt-8 sm:rounded-b-[64px]">
      <div className="profile-aura" aria-hidden="true" />
      <div className="profile-grid" aria-hidden="true" />
      <svg className="profile-rings" viewBox="0 0 760 760" fill="none" aria-hidden="true">
        <circle cx="380" cy="380" r="370" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 12" />
        <circle cx="380" cy="380" r="290" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="380" cy="380" r="205" stroke="currentColor" strokeWidth="1.5" strokeDasharray="40 16" />
        <circle cx="380" cy="380" r="120" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      <div className="container-page relative">
        <nav
          aria-label={t("breadcrumbFaculties")}
          className="rise flex flex-wrap items-center gap-2 text-xs opacity-80 sm:text-[13px]"
        >
          <Link href="/" className="hover:underline">
            {t("breadcrumbFaculties")}
          </Link>
          <span aria-hidden="true">›</span>
          <Link href={`/?faculty=${identity.faculty.id}`} className="hover:underline">
            {identity.faculty.name}
          </Link>
          <span aria-hidden="true">›</span>
          <span className="font-bold">{t("breadcrumbProfileOf", { name: identity.fullName })}</span>
        </nav>

        <div className="mt-10 flex flex-col items-center gap-10 lg:flex-row lg:gap-16">
          {/* آواتار با حلقه‌ی چرخان و دو برچسب شناور */}
          <div className="rise relative flex-none" style={{ "--d": ".1s" }}>
            <div className="avatar-ring">
              <div className="avatar-core size-44 sm:size-56 lg:size-[236px]">
                <div className="relative size-full overflow-hidden rounded-full">
                  <AvatarEdit hasImage={Boolean(identity.avatarUrl)}>
                    {identity.avatarUrl ? (
                      <Image
                        src={identity.avatarUrl}
                        alt={identity.fullName}
                        fill
                        priority
                        sizes="240px"
                        className="object-cover"
                      />
                    ) : (
                      <div
                        className="grid size-full place-items-center text-5xl font-black text-[color:var(--oa)] sm:text-7xl"
                        style={{ background: "linear-gradient(145deg, var(--a), color-mix(in oklab, var(--a) 35%, #fff))" }}
                      >
                        {initialsOf(identity.fullName, locale)}
                      </div>
                    )}
                  </AvatarEdit>
                </div>
              </div>
            </div>

            <span className="profile-glass profile-float-a absolute -end-10 top-5 hidden rounded-full px-[18px] py-2 text-[13px] font-bold sm:block">
              {identity.rank.label}
            </span>
            {acceptingStudents.value && (
              <span className="profile-glass profile-float-b absolute -start-10 bottom-7 hidden items-center gap-2 rounded-full px-[18px] py-2 text-[13px] font-bold sm:flex">
                <i className="profile-pulse inline-block size-[9px] rounded-full bg-[color:var(--a)]" aria-hidden="true" />
                {tSide("activeAdmission")}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 text-center lg:text-start">
            <div className="rise flex flex-wrap items-center justify-center gap-2 lg:justify-start" style={{ "--d": ".15s" }}>
              <span className="profile-glass rounded-full px-4 py-2 text-[13px] font-medium">{identity.faculty.name}</span>
              <span className="profile-glass rounded-full px-4 py-2 text-[13px] font-medium">{identity.department.name}</span>
              {/* در سایت عمومی null = مخفی؛ در پنل "" = کادر ویرایش */}
              {identity.positionTitle != null && (
                <Editable
                  className="rounded-full bg-[color:var(--a)] px-4 py-2 text-[13px] font-bold text-[color:var(--oa)]"
                  value={identity.positionTitle}
                  target={{ path: ["identity", "positionTitle"] }}
                  placeholder={locale === "en" ? "Job title (optional)" : "عنوان سازمانی (اختیاری)"}
                />
              )}
            </div>

            <h1
              className="rise mt-5 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl"
              style={{ "--d": ".25s" }}
            >
              <Editable
                value={identity.fullName}
                target={{ path: ["identity", "fullName"] }}
                placeholder={locale === "en" ? "Full name" : "نام و نام خانوادگی"}
              />
            </h1>

            {identity.summary != null && (
              <p className="rise mt-4 max-w-2xl text-base leading-8 opacity-90 sm:text-lg lg:max-w-xl" style={{ "--d": ".35s" }}>
                <Editable
                  multiline
                  value={identity.summary}
                  target={{ path: ["identity", "summary"] }}
                  placeholder={locale === "en" ? "Short introduction (optional)" : "معرفی کوتاه (اختیاری)"}
                />
              </p>
            )}

            <div className="rise mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start" style={{ "--d": ".45s" }}>
              <a
                href="#contact-form"
                className="profile-cta inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-[15px] font-extrabold"
              >
                <CalendarClock className="size-4" aria-hidden="true" />
                {t("scheduleMeeting")}
              </a>
              <CopyLinkButton tone="dark" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}