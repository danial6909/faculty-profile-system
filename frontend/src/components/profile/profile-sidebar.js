import { useLocale, useTranslations } from "next-intl";
import { Mail, Phone, DoorOpen, Clock, FlaskConical, ArrowLeft } from "lucide-react";
import Badge from "../ui/badge";
import ContactMessageForm from "./contact-message-form";
import { BlockList } from "./blocks/block-renderer";
import { localizeDigits, weekdayName } from "@/lib/format";
import BlockInserter from "./editing/block-inserter";
import EditOnly from "./editing/edit-only";

export default function ProfileSidebar({ profile }) {
  const t = useTranslations("ProfileSidebar");
  const locale = useLocale();
  const { identity, contact, sidebar, acceptingStudents } = profile;

  // فقط پیوندهایی که واقعاً مقدار دارند
  const links = [
    contact.links.orcid && { label: "ORCID iD", href: `https://orcid.org/${contact.links.orcid}` },
    contact.links.scholar && { label: "Google Scholar", href: contact.links.scholar },
    contact.links.github && { label: "GitHub", href: contact.links.github },
    contact.links.researchgate && { label: "ResearchGate", href: contact.links.researchgate },
    contact.links.website && { label: "Website", href: contact.links.website },
  ].filter(Boolean);

  const officeHours = contact.officeHours ?? [];

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-neutral-900">
          <Mail className="size-4 text-brand" />
          {t("contactInfoTitle")}
        </h2>
        <ul className="space-y-3 text-xs text-neutral-600">
          {contact.email && (
            <li>
              <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-brand">
                <Mail className="size-3.5 text-neutral-400" />
                {contact.email}
              </a>
            </li>
          )}
          {contact.phone && (
            <li className="flex items-center gap-2">
              <Phone className="size-3.5 text-neutral-400" />
              {localizeDigits(contact.phone, locale)}
            </li>
          )}
          {contact.officeLabel && (
            <li className="flex items-center gap-2">
              <DoorOpen className="size-3.5 text-neutral-400" />
              {identity.department.name} — {contact.officeLabel}
            </li>
          )}
        </ul>

        {officeHours.length > 0 && (
          <>
            <p className="mb-2 mt-4 text-[11px] font-semibold text-neutral-500">{t("officeHoursTitle")}</p>
            <ul className="space-y-1.5">
              {officeHours.map((slot) => (
                <li
                  key={`${slot.day}-${slot.from}`}
                  className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-1.5 text-xs text-neutral-600"
                >
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-3.5 text-neutral-400" />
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
            <p className="mb-2 mt-4 text-[11px] font-semibold text-neutral-500">{t("linksTitle")}</p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {links.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-center text-neutral-600 hover:border-brand hover:text-brand"
                >
                  {label}
                </a>
              ))}
            </div>
          </>
        )}
      </section>

         {sidebar.length > 0 ? (
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card">
          <BlockList blocks={sidebar} />
          <BlockInserter scope={{ sidebar: true }} />
        </section>
      ) : (
        <EditOnly>
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card">
            <BlockInserter scope={{ sidebar: true }} />
          </section>
        </EditOnly>
      )}

      {acceptingStudents.value && (
        <section className="rounded-2xl border-2 border-secondary-200 bg-secondary-50 p-5">
          <div className="mb-2 flex items-center gap-2">
            <FlaskConical className="size-4 text-secondary-700" />
            <Badge tone="secondary">{t("activeAdmission")}</Badge>
          </div>
          <h3 className="mb-1 text-sm font-bold text-secondary-900">{identity.department.name}</h3>
          {acceptingStudents.text && (
            <p className="mb-3 text-xs leading-6 text-secondary-800">{acceptingStudents.text}</p>
          )}
          <a
            href="#contact-form"
            className="inline-flex items-center gap-1 text-xs font-semibold text-secondary-700 hover:underline"
          >
            <ArrowLeft className="size-3.5 ltr:rotate-180" />
            {t("moreInfo")}
          </a>
        </section>
      )}

      <section id="contact-form" className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card">
        <h2 className="mb-3 text-sm font-bold text-neutral-900">{t("messageFormTitle")}</h2>
        <ContactMessageForm professorName={identity.fullName} />
      </section>
    </div>
  );
}