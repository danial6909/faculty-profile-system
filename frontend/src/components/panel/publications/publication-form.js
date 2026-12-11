"use client";

import { useState } from "react";
import Button from "@/components/ui/button";
import Field from "@/components/ui/field";
import Input from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import { LIMITS, VENUE_TYPES, toFormValues, validatePublication } from "@/lib/publications/validate";

const EMPTY = {
  title: "", titleEn: "", venue: "", venueType: "journal", year: "", volume: "", issue: "", pages: "",
  doi: "", url: "", keywords: "", openAccess: false, abstract: "", otherAuthors: "",
};

const selectCls =
  "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

export default function PublicationForm({ publication, ownerName, pending, serverErrors, onSubmit, onCancel }) {
  const [values, setValues] = useState(publication ? toFormValues(publication) : EMPTY);
  const [clientErrors, setClientErrors] = useState({});
  const errors = { ...serverErrors, ...clientErrors }; // خطای محلی (تازه‌تر) روی خطای سرور می‌نشیند

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
    setClientErrors((c) => ({ ...c, [key]: undefined }));
  };

  function handleSubmit(e) {
    e.preventDefault();
    const found = validatePublication(values);
    setClientErrors(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4" dir="rtl">
      <h2 className="text-lg font-bold text-neutral-900">{publication ? "ویرایش مقاله" : "افزودن مقاله"}</h2>

      <Field label="عنوان مقاله" required error={errors.title} hint="به زبان اصلی مقاله بنویس.">
        {(p) => <Input {...p} dir="auto" value={values.title} onChange={set("title")} maxLength={LIMITS.title} />}
      </Field>

      <Field label="عنوان انگلیسی (اختیاری)" error={errors.titleEn}>
        {(p) => <Input {...p} dir="ltr" value={values.titleEn} onChange={set("titleEn")} maxLength={LIMITS.title} />}
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="نام نشریه یا کنفرانس" required error={errors.venue}>
          {(p) => <Input {...p} dir="auto" value={values.venue} onChange={set("venue")} maxLength={LIMITS.venue} />}
        </Field>
        <Field label="نوع انتشار" required error={errors.venueType}>
          {(p) => (
            <select {...p} className={selectCls} value={values.venueType} onChange={set("venueType")}>
              {VENUE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Field label="سال (میلادی)" required error={errors.year}>
          {(p) => <Input {...p} dir="ltr" inputMode="numeric" value={values.year} onChange={set("year")} />}
        </Field>
        <Field label="جلد" error={errors.volume}>
          {(p) => <Input {...p} dir="ltr" value={values.volume} onChange={set("volume")} maxLength={LIMITS.volume} />}
        </Field>
        <Field label="شماره" error={errors.issue}>
          {(p) => <Input {...p} dir="ltr" value={values.issue} onChange={set("issue")} maxLength={LIMITS.issue} />}
        </Field>
        <Field label="صفحات" error={errors.pages}>
          {(p) => <Input {...p} dir="ltr" value={values.pages} onChange={set("pages")} maxLength={LIMITS.pages} />}
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="DOI" error={errors.doi} hint="با یا بدون https://doi.org/ پذیرفته می‌شود.">
          {(p) => <Input {...p} dir="ltr" placeholder="10.1109/ABC.2024.123" value={values.doi} onChange={set("doi")} />}
        </Field>
        <Field label="پیوند مقاله" error={errors.url}>
          {(p) => <Input {...p} dir="ltr" placeholder="https://" value={values.url} onChange={set("url")} />}
        </Field>
      </div>

      <Field label="سایر نویسندگان" error={errors.otherAuthors} hint={`هر نفر در یک خط. «${ownerName}» به‌عنوان نویسنده‌ی شما خودکار ثبت می‌شود.`}>
        {(p) => <Textarea {...p} dir="auto" rows={3} value={values.otherAuthors} onChange={set("otherAuthors")} />}
      </Field>

      <Field label="کلیدواژه‌ها" error={errors.keywords} hint="با کاما جدا کن.">
        {(p) => <Input {...p} dir="auto" value={values.keywords} onChange={set("keywords")} />}
      </Field>

      <Field label="چکیده (اختیاری)" error={errors.abstract}>
        {(p) => <Textarea {...p} dir="auto" rows={4} value={values.abstract} onChange={set("abstract")} maxLength={LIMITS.abstract} />}
      </Field>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700">
        <input type="checkbox" className="size-4 accent-brand" checked={values.openAccess} onChange={set("openAccess")} />
        دسترسی آزاد (Open Access)
      </label>

      <div className="flex items-center gap-3 border-t border-neutral-200 pt-4">
        <Button type="submit" disabled={pending}>
          {pending ? "در حال ذخیره..." : "ذخیره"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={pending}>
          انصراف
        </Button>
        {errors.doi && serverErrors?.doi && <span className="text-[11px] text-red-600">ثبت تکراری ممکن نیست.</span>}
      </div>
    </form>
  );
}