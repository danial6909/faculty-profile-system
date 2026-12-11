"use client";

import Editable from "./editable";
import { useEdit } from "./edit-context";
import { AddItemButton, ItemToolbar, YearFields } from "./list-items";

const KINDS = {
  education: {
    title: ["degree", "field"],
    meta: "institution",
    add: "افزودن مدرک",
    ph: { degree: ["مدرک", "Degree"], field: ["رشته", "Field"], institution: ["دانشگاه", "Institution"] },
  },
  roles: {
    title: ["title"],
    meta: "organization",
    add: "افزودن سابقه",
    ph: { title: ["عنوان سمت", "Position"], organization: ["سازمان", "Organization"] },
  },
};

// متن راهنمای خالی‌بودن به زبان محتوایی که الان ویرایش می‌شود
function useHint() {
  const edit = useEdit();
  return ([fa, en]) => (edit?.locale === "en" ? en : fa);
}

const target = (blockId, i, key) => ({ block: blockId, path: ["items", i, key] });

export function TimelineEditor({ blockId, items, kind }) {
  const cfg = KINDS[kind];
  const hint = useHint();

  return (
    <div>
      <ul className="flex flex-col gap-3">
        {items.map((item, i) => (
          <li key={i} className="rounded-2xl border border-dashed border-neutral-300 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[17px] font-extrabold leading-7 text-neutral-900">
                  {cfg.title.map((key, k) => (
                    <span key={key}>
                      {k > 0 && " — "}
                      <Editable value={item[key]} target={target(blockId, i, key)} placeholder={hint(cfg.ph[key])} />
                    </span>
                  ))}
                </p>
                <p className="text-sm text-neutral-500">
                  <Editable
                    value={item[cfg.meta]}
                    target={target(blockId, i, cfg.meta)}
                    placeholder={hint(cfg.ph[cfg.meta])}
                  />
                </p>
              </div>
              <ItemToolbar blockId={blockId} index={i} count={items.length} />
            </div>
            <YearFields blockId={blockId} index={i} startYear={item.startYear} endYear={item.endYear} />
          </li>
        ))}
      </ul>
      <AddItemButton blockId={blockId} label={cfg.add} />
    </div>
  );
}

const TEACHING_FIELDS = [
  ["title", ["عنوان درس", "Course title"], "text-sm font-extrabold text-neutral-800"],
  ["level", ["مقطع", "Level"], "text-xs text-neutral-500"],
  ["term", ["نیم‌سال (اختیاری)", "Term (optional)"], "text-xs text-neutral-500"],
  ["institution", ["دانشگاه (اختیاری)", "Institution (optional)"], "text-xs text-neutral-500"],
];

export function TeachingEditor({ blockId, items }) {
  const hint = useHint();

  return (
    <div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((course, i) => (
          <li key={i} className="rounded-2xl border border-dashed border-neutral-300 p-4">
            <div className="mb-2 flex justify-end">
              <ItemToolbar blockId={blockId} index={i} count={items.length} />
            </div>
            {TEACHING_FIELDS.map(([key, ph, cls]) => (
              <p key={key} className={`mt-1 ${cls}`}>
                <Editable value={course[key]} target={target(blockId, i, key)} placeholder={hint(ph)} />
              </p>
            ))}
          </li>
        ))}
      </ul>
      <AddItemButton blockId={blockId} label="افزودن درس" />
    </div>
  );
}