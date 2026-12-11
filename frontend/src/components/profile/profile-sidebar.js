import { useLocale, useTranslations } from "next-intl";
import { Mail, Phone, DoorOpen, Clock } from "lucide-react";
import ContactMessageForm from "./contact-message-form";
import Reveal from "./reveal";
import { BlockList } from "./blocks/block-renderer";
import BlockInserter from "./editing/block-inserter";
import EditOnly from "./editing/edit-only";
import EditSwitch from "./editing/edit-switch";
import ContactEditor from "./editing/contact-editor";
import AcceptingEditor from "./editing/accepting-editor";
import { localizeDigits, weekdayName } from "@/lib/format";

export default function ProfileSidebar({ profile }) {
  const t = useTranslations("ProfileSidebar");
  const locale = useLocale();
  const { identity, contact, sidebar, acceptingStudents } = profile;

  // فقط پیوندهایی که واقعاً مقدار دارند (اعتبارسنجی در resolveProfile انجام شده)
  const links = [
    contact.links.orcid && { label: "ORCID iD", href: `https://orcid.org/${contact.links.orcid}` },
    contact.links.scholar && { label: "Google Scholar", href: contact.links.scholar },
    contact.links.github && { label: "GitHub", href: contact.links.github },
    contact.links.researchgate && { label: "ResearchGate", href: contact.links.researchgate },
    contact.links.website && { label: "Website", href: contact.links.website },
  ].filter(Boolean);

  const officeHours = contact.officeHours ?? [];

  const contactView = (
    <>
      <ul className="space-y-3 text-sm text-neutral-700">
        {contact.email && (
          <li>
            <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-brand">
              <Mail className="size-4 text-neutral-400" aria-hidden="true" />
              {contact.email}
            </a>
          </li>
        )}
        {contact.phone && (
          <li className="flex items-center gap-2">
            <Phone className="size-4 text-neutral-400" aria-hidden="true" />
            {localizeDigits(contact.phone, locale)}
          </li>
        )}
        {contact.officeLabel && (
          <li className="flex items-center gap-2">
            <DoorOpen className="size-4 text-neutral-400" aria-hidden="true" />
            {identity.department.name} — {contact.officeLabel}
          </li>
        )}
      </ul>

      {officeHours.length > 0 && (
        <>
          <p className="mb-2 mt-5 text-[13px] text-neutral-500">{t("officeHoursTitle")}</p>
          <ul className="space-y-2">
            {officeHours.map((slot) => (
              <li
                key={`${slot.day}-${slot.from}`}
                className="profile-soft flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm text-neutral-700"
              >
                <span className="flex items-center gap-1.5">
                  <Clock className="size-3.5 text-neutral-400" aria-hidden="true" />
                  {weekdayName(slot.day, locale)}
                </span>
                <span>
                  {localizeDigits(slot.from, locale)} - {localizeDigits(slot.to, locale)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {links.length > 0 && (
        <>
          <p className="mb-2 mt-5 text-[13px] text-neutral-500">{t("linksTitle")}</p>
          <div className="grid grid-cols-2 gap-2">
            {links.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="profile-tag rounded-2xl px-3 py-2.5 text-center text-[13px] font-medium"
              >
                {label}
              </a>
            ))}
          </div>
        </>
      )}
    </>
  );

  const acceptingView = acceptingStudents.value ? (
    <Reveal>
      <section className="profile-accept">
        <svg
          aria-hidden="true"
          className="absolute -bottom-16 -start-14 opacity-20"
          width="190"
          height="190"
          viewBox="0 0 190 190"
          fill="none"
        >
          <circle cx="95" cy="95" r="90" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="95" cy="95" r="58" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 8" />
        </svg>
        <span className="relative inline-flex items-center gap-2 rounded-full bg-[color:var(--a)] px-3.5 py-1 text-xs font-extrabold text-[color:var(--oa)]">
          <i className="profile-pulse inline-block size-2 rounded-full bg-[color:var(--oa)]" aria-hidden="true" />
          {t("activeAdmission")}
        </span>
        {acceptingStudents.text && (
          <p className="relative mt-3.5 text-base font-bold leading-8">{acceptingStudents.text}</p>
        )}
      </section>
    </Reveal>
  ) : null;

  return (
    <div className="flex flex-col gap-6">
      <Reveal>
         <section id="profile-contact" className="profile-card !p-7">
          <h2 className="mb-4 text-lg font-extrabold text-neutral-900">{t("contactInfoTitle")}</h2>
          <EditSwitch view={contactView} edit={<ContactEditor profile={profile} />} />
        </section>
      </Reveal>

      {sidebar.length > 0 ? (
        <Reveal>
          <section className="profile-card !p-7">
            <BlockList blocks={sidebar} />
            <BlockInserter scope={{ sidebar: true }} />
          </section>
        </Reveal>
      ) : (
        <EditOnly>
          <section className="profile-card !p-7">
            <BlockInserter scope={{ sidebar: true }} />
          </section>
        </EditOnly>
      )}

      <EditSwitch view={acceptingView} edit={<AcceptingEditor accepting={acceptingStudents} />} />

      <Reveal>
        <section id="contact-form" className="profile-card !p-7">
          <h2 className="mb-4 text-lg font-extrabold text-neutral-900">{t("messageFormTitle")}</h2>
          <ContactMessageForm professorName={identity.fullName} />
        </section>
      </Reveal>
    </div>
  );
}