"use client";

import Editable from "./editable";
import { useEdit } from "./edit-context";

// کارت «پذیرش دانشجو» در پنل: کلید روشن/خاموش + متن قابل‌ویرایش
export default function AcceptingEditor({ accepting }) {
  const edit = useEdit();
  const on = accepting.value;

  return (
    <section className={on ? "profile-accept" : "profile-card !p-6"}>
      <label className="relative flex cursor-pointer items-center gap-3 text-sm font-bold">
        <input
          type="checkbox"
          className="size-4 accent-brand"
          checked={on}
          onChange={(e) => edit.setValue({ path: ["acceptingStudents", "value"] }, e.target.checked)}
        />
        در حال حاضر دانشجو می‌پذیرم
      </label>
      {on && (
        <p className="relative mt-3.5 text-base font-bold leading-8">
          <Editable
            multiline
            value={accepting.text ?? ""}
            target={{ path: ["acceptingStudents", "text"] }}
            placeholder={edit.locale === "en" ? "Describe who you are admitting…" : "توضیح بده چه کسانی را می‌پذیری…"}
          />
        </p>
      )}
    </section>
  );
}