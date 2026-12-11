import { useLocale, useTranslations } from "next-intl";
import { Quote } from "lucide-react";
import Badge from "../../ui/badge";
import Editable from "../editing/editable";
import { formatNumber, formatYear, formatYearRange } from "@/lib/format";
import EditSwitch from "../editing/edit-switch";
import { TimelineEditor, TeachingEditor } from "../editing/list-editors";

export function HeadingBlock({ data, blockId, icon: Icon }) {
  const target = { block: blockId, path: ["text"] };

  if (data.level === 3) {
    return (
      <h3 className="text-sm font-bold text-neutral-900">
        <Editable value={data.text} target={target} />
      </h3>
    );
  }

  return (
    <div className="flex items-center gap-3.5">
      {Icon && (
        <span className="profile-ico">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      )}
      <h2 className="text-xl font-extrabold text-neutral-900 sm:text-[22px]">
        <Editable value={data.text} target={target} />
      </h2>
    </div>
  );
}

// خط زمانی عمودی؛ مورد «جاری» (بدون سال پایان) نقطه‌ی ضربان‌دار دارد
function Timeline({ items, renderTitle, renderMeta, renderRange }) {
  return (
    <ol className="profile-tl">
      {items.map((item, i) => {
        const range = renderRange(item);
        return (
          <li key={i} className="profile-tl-item">
            <span className={`profile-tl-dot${item.endYear == null ? " is-live" : ""}`} aria-hidden="true" />
            {range && <span className="profile-chip-dark">{range}</span>}
            <p className="mt-1.5 text-[17px] font-extrabold leading-7 text-neutral-900">{renderTitle(item)}</p>
            <p className="text-sm text-neutral-500">{renderMeta(item)}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function EducationListBlock({ data, blockId }) {
  const locale = useLocale();
  const present = useTranslations("EducationTab")("present");
  return (
    <EditSwitch
      view={
        <Timeline
          items={data.items}
          renderRange={(item) => formatYearRange(item.startYear, item.endYear, locale, present)}
          renderTitle={(item) => [item.degree, item.field].filter(Boolean).join(" — ")}
          renderMeta={(item) => item.institution}
        />
      }
      edit={<TimelineEditor blockId={blockId} items={data.items} kind="education" />}
    />
  );
}

export function ExecutiveRolesBlock({ data, blockId }) {
  const locale = useLocale();
  const present = useTranslations("EducationTab")("present");
  return (
    <EditSwitch
      view={
        <Timeline
          items={data.items}
          renderRange={(item) => formatYearRange(item.startYear, item.endYear, locale, present)}
          renderTitle={(item) => item.title}
          renderMeta={(item) => item.organization}
        />
      }
      edit={<TimelineEditor blockId={blockId} items={data.items} kind="roles" />}
    />
  );
}

export function TeachingListBlock({ data, blockId }) {
  return (
    <EditSwitch
      view={
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {data.items.map((course, i) => (
            <li key={i} className="profile-soft rounded-2xl p-4">
              <p className="text-sm font-extrabold text-neutral-800">{course.title}</p>
              {course.level && <p className="mt-1 text-xs text-neutral-500">{course.level}</p>}
              {course.term && (
                <p className="mt-2 inline-block rounded-full bg-white px-3 py-1 text-[11px] font-medium text-neutral-600 ring-1 ring-neutral-200">
                  {course.term}
                </p>
              )}
            </li>
          ))}
        </ul>
      }
      edit={<TeachingEditor blockId={blockId} items={data.items} />}
    />
  );
}

export function PublicationListBlock({ data }) {
  const t = useTranslations("PublicationsTab");
  const locale = useLocale();
  const items = data.items ?? [];
  if (items.length === 0) return null;

  return (
    <ul>
      {items.map((pub) => (
        <li key={pub.id} className="profile-pub">
          <span className="profile-pub-year">{formatYear(pub.year, locale)}</span>
          <div className="min-w-0">
            <p dir="auto" className="text-base font-bold leading-7 text-neutral-900">
              {pub.title}
            </p>
            <p dir="auto" className="text-[13px] text-neutral-500">
              {pub.venue}
              {pub.doi && (
                <>
                  {" · DOI: "}
                  <a
                    href={`https://doi.org/${pub.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-brand hover:underline"
                  >
                    {pub.doi}
                  </a>
                </>
              )}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {pub.openAccess && <Badge tone="secondary">{t("openAccess")}</Badge>}
              {pub.citationsCount != null && (
                <span className="profile-tag inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs">
                  <Quote className="size-3" aria-hidden="true" />
                  {formatNumber(pub.citationsCount, locale)} {t("citationsSuffix")}
                </span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function GalleryBlock({ data }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {data.items.map((img) => (
        <div key={img.mediaId} className="overflow-hidden rounded-xl">
          {/* eslint-disable-next-line @next/next/no-img-element -- موقتی: بعداً با next/image و رسانه‌ی واقعی */}
          <img
            src={img.url}
            alt={img.alt ?? ""}
            loading="lazy"
            className="h-20 w-full object-cover transition-transform duration-500 hover:scale-110"
          />
        </div>
      ))}
    </div>
  );
}