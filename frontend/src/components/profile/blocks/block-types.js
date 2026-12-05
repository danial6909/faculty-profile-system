import { useLocale, useTranslations } from "next-intl";
import { Quote } from "lucide-react";
import Badge from "../../ui/badge";
import { formatNumber, formatYearRange } from "@/lib/format";
import Editable from "../editing/editable";

export function HeadingBlock({ data, blockId }) {
  const Tag = data.level === 3 ? "h3" : "h2";
  const size = data.level === 3 ? "text-sm" : "text-base";
  return (
    <Tag className={`${size} border-s-4 border-brand ps-3 font-bold text-neutral-900`}>
      <Editable value={data.text} target={{ block: blockId, path: ["text"] }} />
    </Tag>
  );
}

function Timeline({ items, renderTitle, renderMeta }) {
  return (
    <ol className="relative space-y-6 border-e-2 border-neutral-200 pe-5">
      {items.map((item, i) => (
        <li key={i} className="relative">
          <span className="absolute -end-[26px] top-1 size-3 rounded-full bg-brand ring-4 ring-brand-soft" />
          <p className="text-sm font-bold text-neutral-900">{renderTitle(item)}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{renderMeta(item)}</p>
        </li>
      ))}
    </ol>
  );
}

export function EducationListBlock({ data }) {
  const locale = useLocale();
  const present = useTranslations("EducationTab")("present");
  return (
    <Timeline
      items={data.items}
      renderTitle={(item) => [item.degree, item.field].filter(Boolean).join(" — ")}
      renderMeta={(item) =>
        [item.institution, formatYearRange(item.startYear, item.endYear, locale, present)]
          .filter(Boolean)
          .join(" · ")
      }
    />
  );
}

export function ExecutiveRolesBlock({ data }) {
  const locale = useLocale();
  const present = useTranslations("EducationTab")("present");
  return (
    <Timeline
      items={data.items}
      renderTitle={(item) => item.title}
      renderMeta={(item) =>
        [item.organization, formatYearRange(item.startYear, item.endYear, locale, present)]
          .filter(Boolean)
          .join(" · ")
      }
    />
  );
}

export function TeachingListBlock({ data }) {
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
        {data.items.map((course, i) => (
          <div key={i} className="rounded-xl bg-neutral-50 p-4">
            <p className="text-sm font-bold text-neutral-800">{course.title}</p>
            {course.level && <p className="mt-1 text-xs text-neutral-500">{course.level}</p>}
            {course.term && (
              <p className="mt-2 inline-block rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-600 ring-1 ring-neutral-200">
                {course.term}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PublicationListBlock({ data }) {
  const t = useTranslations("PublicationsTab");
  const locale = useLocale();
  const items = data.items ?? [];
  if (items.length === 0) return null;

  return (
    <ul className="space-y-4">
      {items.map((pub) => (
        <li key={pub.id} className="border-b border-neutral-100 pb-4 last:border-0 last:pb-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="primary">{pub.year}</Badge>
            {pub.openAccess && <Badge tone="secondary">{t("openAccess")}</Badge>}
          </div>
          <p className="text-sm font-semibold leading-6 text-neutral-800">{pub.title}</p>
          <p className="mt-1 text-xs text-neutral-500">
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
          {pub.citationsCount != null && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-neutral-500">
              <Quote className="size-3.5" />
              {formatNumber(pub.citationsCount, locale)} {t("citationsSuffix")}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

export function GalleryBlock({ data }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {data.items.map((img) => (
        // eslint-disable-next-line @next/next/no-img-element -- موقتی: بعداً با next/image و رسانه‌ی واقعی
        <img
          key={img.mediaId}
          src={img.url}
          alt={img.alt ?? ""}
          loading="lazy"
          className="h-16 w-full rounded-lg object-cover"
        />
      ))}
    </div>
  );
}