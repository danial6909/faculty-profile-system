"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEdit } from "./editing/edit-context";
import Reveal from "./reveal";

function Chips({ interests, className }) {
  const t = useTranslations("BioTab");
  const edit = useEdit();
  const [draft, setDraft] = useState("");

  // در سایت عمومی اگر علایقی نیست چیزی نشان نده
  if (!edit && interests.length === 0) return null;

  const commit = () => {
    if (draft.trim()) edit.addInterest(draft);
    setDraft("");
  };

  return (
    <div className={className}>
      <h3 className="mb-3 text-sm font-bold text-neutral-900">{t("researchAreasTitle")}</h3>
      <ul className="flex flex-wrap gap-2.5">
        {interests.map((tag, i) => (
          <li
            key={`${tag}-${i}`}
            className="profile-tag inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium"
          >
            {tag}
            {edit && (
              <button
                type="button"
                aria-label={`حذف ${tag}`}
                onClick={() => edit.removeInterest(i)}
                className="grid size-4 place-items-center rounded-full hover:bg-black/10"
              >
                <X className="size-3" />
              </button>
            )}
          </li>
        ))}
        {edit && (
          <li>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === "," || e.key === "،") {
                  e.preventDefault();
                  commit();
                }
              }}
              onBlur={commit}
              aria-label={edit.locale === "en" ? "Add research interest" : "افزودن علاقه‌ی پژوهشی"}
              placeholder={edit.locale === "en" ? "Add interest + Enter" : "افزودن علاقه + Enter"}
              className="w-44 rounded-full border border-dashed border-neutral-300 bg-white px-4 py-2 text-[13px] outline-none focus:border-brand"
            />
          </li>
        )}
      </ul>
    </div>
  );
}

// standalone = وقتی هیچ بلوکی در منو نیست و علایق کارت مستقل می‌گیرند
export default function InterestChips({ interests, standalone = false }) {
  const edit = useEdit();
  if (!interests) return null;

  if (!standalone) return <Chips interests={interests} className="mt-6" />;
  if (!edit && interests.length === 0) return null;

  return (
    <Reveal>
      <section className="profile-card">
        <Chips interests={interests} />
      </section>
    </Reveal>
  );
}