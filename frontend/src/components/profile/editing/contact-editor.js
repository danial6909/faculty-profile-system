"use client";

import { useId } from "react";
import { Plus, X } from "lucide-react";
import Editable from "./editable";
import { useEdit } from "./edit-context";
import { weekdayName } from "@/lib/format";
import { isHttpUrl, isOrcid } from "@/lib/profile/validators";

const DAYS = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"]; // هفته از شنبه
const inputCls =
  "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

// ایمیل/تلفن: مقدار + کنترل «نمایش در صفحه‌ی عمومی» (پیش‌فرض خصوصی)
function PrivateField({ label, type, field, data }) {
  const edit = useEdit();
  const id = useId();
  const set = (key, value) => edit.setValue({ path: ["contact", field, key] }, value);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs text-neutral-500">
        {label}
      </label>
      <input
        id={id}
        type={type}
        dir="ltr"
        value={data?.value ?? ""}
        onChange={(e) => set("value", e.target.value)}
        className={inputCls}
      />
      <label className="flex cursor-pointer items-center gap-2 text-[11px] text-neutral-600">
        <input
          type="checkbox"
          className="size-3.5 accent-brand"
          checked={data?.visibility === "public"}
          onChange={(e) => set("visibility", e.target.checked ? "public" : "private")}
        />
        نمایش در صفحه‌ی عمومی
      </label>
    </div>
  );
}

function OfficeHoursEditor({ slots }) {
  const edit = useEdit();
  const update = (next) => edit.setValue({ path: ["contact", "officeHours"] }, next);
  const change = (i, key, value) => update(slots.map((s, idx) => (idx === i ? { ...s, [key]: value } : s)));

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-neutral-500">ساعات حضور</p>
      {slots.map((slot, i) => {
        const invalid = !slot.from || !slot.to || slot.from >= slot.to;
        return (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <select
              aria-label="روز"
              value={slot.day}
              onChange={(e) => change(i, "day", e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-2 py-2 text-sm"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {weekdayName(d, edit.locale)}
                </option>
              ))}
            </select>
            <input
              type="time"
              dir="ltr"
              aria-label="از ساعت"
              value={slot.from}
              onChange={(e) => change(i, "from", e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            />
            <span className="text-neutral-400">تا</span>
            <input
              type="time"
              dir="ltr"
              aria-label="تا ساعت"
              value={slot.to}
              onChange={(e) => change(i, "to", e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            />
            <button
              type="button"
              aria-label="حذف این بازه"
              onClick={() => update(slots.filter((_, idx) => idx !== i))}
              className="grid size-7 place-items-center rounded-md text-red-600 hover:bg-red-50"
            >
              <X className="size-3.5" />
            </button>
            {invalid && <span className="basis-full text-[11px] text-red-600">ساعت پایان باید بعد از شروع باشد.</span>}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => update([...slots, { day: "sat", from: "10:00", to: "12:00" }])}
        className="inline-flex w-fit items-center gap-1.5 rounded-full border border-dashed border-neutral-300 px-3.5 py-1.5 text-xs text-neutral-500 hover:border-brand hover:text-brand"
      >
        <Plus className="size-3.5" />
        افزودن بازه
      </button>
    </div>
  );
}

const LINKS = [
  { key: "orcid", label: "ORCID iD", placeholder: "0000-0002-1234-5678", valid: isOrcid, error: "قالب ORCID نامعتبر است." },
  { key: "scholar", label: "Google Scholar", placeholder: "https://scholar.google.com/…", valid: isHttpUrl, error: "آدرس باید با https:// شروع شود." },
  { key: "github", label: "GitHub", placeholder: "https://github.com/…", valid: isHttpUrl, error: "آدرس باید با https:// شروع شود." },
  { key: "researchgate", label: "ResearchGate", placeholder: "https://www.researchgate.net/…", valid: isHttpUrl, error: "آدرس باید با https:// شروع شود." },
  { key: "website", label: "وب‌سایت شخصی", placeholder: "https://…", valid: isHttpUrl, error: "آدرس باید با https:// شروع شود." },
];

function LinksEditor({ links }) {
  const edit = useEdit();
  const baseId = useId();

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-neutral-500">نمایه‌ها و پیوندهای پژوهشی</p>
      {LINKS.map(({ key, label, placeholder, valid, error }) => {
        const value = links[key] ?? "";
        const bad = value.trim() !== "" && !valid(value.trim());
        return (
          <div key={key} className="flex flex-col gap-1">
            <label htmlFor={`${baseId}-${key}`} className="text-[11px] text-neutral-500">
              {label}
            </label>
            <input
              id={`${baseId}-${key}`}
              dir="ltr"
              value={value}
              placeholder={placeholder}
              aria-invalid={bad || undefined}
              onChange={(e) =>
                edit.setValue({ path: ["contact", "links", key] }, e.target.value.trim() === "" ? null : e.target.value)
              }
              className={`${inputCls} aria-invalid:border-red-500`}
            />
            {bad && <span className="text-[11px] text-red-600">{error}</span>}
          </div>
        );
      })}
    </div>
  );
}

export default function ContactEditor({ profile }) {
  const edit = useEdit();
  const { contact, identity, draft } = profile;
  const hint = edit.locale === "en" ? "Office location (e.g. Room 408)" : "محل دفتر (مثلاً اتاق ۴۰۸)";

  return (
    <div className="flex flex-col gap-5">
      <PrivateField label="ایمیل" type="email" field="email" data={draft?.email} />
      <PrivateField label="تلفن" type="tel" field="phone" data={draft?.phone} />

      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-neutral-500">محل دفتر</p>
        <p className="text-sm text-neutral-700">
          {identity.department.name} —{" "}
          <Editable value={contact.officeLabel} target={{ path: ["contact", "officeLabel"] }} placeholder={hint} />
        </p>
      </div>

      <OfficeHoursEditor slots={contact.officeHours ?? []} />
      <LinksEditor links={contact.links ?? {}} />
    </div>
  );
}