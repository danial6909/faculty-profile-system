"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Building2, Pencil, Plus, Trash2 } from "lucide-react";
import Card from "@/components/ui/card";
import {
  removeDepartment,
  removeFaculty,
  submitDepartment,
  submitFaculty,
} from "@/app/(site)/panel/(app)/organization/actions";

const num = new Intl.NumberFormat("fa-IR");
const inputCls =
  "w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-100";

export default function OrganizationView({ data }) {
  // editor: null یا { kind: "faculty" | "department", id?, facultyId?, fa, en }
  const [editor, setEditor] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null); // { ok, text }
  const [pending, startTransition] = useTransition();
    const dialogRef = useRef(null);

  // باز و بسته شدن dialog بر اساس state
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (editor && !dlg.open) dlg.showModal();
    if (!editor && dlg.open) dlg.close();
  }, [editor]);

  const open = (next) => {
    setEditor(next);
    setErrors({});
    setMessage(null);
  };

  const run = (action, payload, successText, onOk) =>
    startTransition(async () => {
      const res = await action(payload);
      if (res.ok) {
        setMessage({ ok: true, text: successText });
        onOk?.();
      } else {
        setErrors(res.errors ?? {});
        setMessage({ ok: false, text: res.message ?? "لطفاً خطاهای فرم را اصلاح کنید." });
      }
    });

  function handleSubmit(e) {
    e.preventDefault();
    const action = editor.kind === "faculty" ? submitFaculty : submitDepartment;
    run(action, editor, "ذخیره شد.", () => setEditor(null));
  }

  function confirmDelete(action, id, label) {
    if (!window.confirm(`«${label}» حذف شود؟`)) return;
    run(action, id, "حذف شد.");
  }

  return (
    <div className="flex flex-col gap-5">
      {message && (
        <p
          role={message.ok ? "status" : "alert"}
          className={`rounded-xl px-4 py-3 text-sm ${message.ok ? "bg-secondary-50 text-secondary-800" : "bg-red-50 text-red-700"}`}
        >
          {message.text}
        </p>
      )}

           <dialog
        ref={dialogRef}
        onClose={() => setEditor(null)} // Escape
        onClick={(e) => e.target === e.currentTarget && setEditor(null)} // کلیک روی پس‌زمینه
        className="m-auto w-[min(34rem,92vw)] rounded-2xl p-0 shadow-2xl backdrop:bg-black/40"
      >
        {editor && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
            <h2 className="text-lg font-extrabold text-neutral-900">
              {editor.id ? "ویرایش" : "افزودن"} {editor.kind === "faculty" ? "دانشکده" : "گروه آموزشی"}
            </h2>

            {message && !message.ok && (
              <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{message.text}</p>
            )}

            <label className="text-xs font-semibold text-neutral-700">
              نام فارسی
              <input
                autoFocus
                dir="rtl"
                value={editor.fa}
                onChange={(e) => setEditor({ ...editor, fa: e.target.value })}
                className={`${inputCls} mt-1.5`}
                aria-invalid={Boolean(errors.fa)}
              />
              {errors.fa && <span className="mt-1 block text-[11px] font-normal text-red-600">{errors.fa}</span>}
            </label>
            <label className="text-xs font-semibold text-neutral-700">
              نام انگلیسی
              <input
                dir="ltr"
                value={editor.en}
                onChange={(e) => setEditor({ ...editor, en: e.target.value })}
                className={`${inputCls} mt-1.5`}
                aria-invalid={Boolean(errors.en)}
              />
              {errors.en && <span className="mt-1 block text-[11px] font-normal text-red-600">{errors.en}</span>}
            </label>

            <div className="flex gap-2">
              <button type="submit" disabled={pending} className="rounded-xl bg-primary-900 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                {pending ? "در حال ذخیره..." : "ذخیره"}
              </button>
              <button type="button" onClick={() => setEditor(null)} className="rounded-xl px-4 py-2.5 text-sm text-neutral-600 hover:bg-neutral-100">
                انصراف
              </button>
            </div>
          </form>
        )}
      </dialog>

      {data.canCreateFaculty && (
        <div>
          <button
            type="button"
            onClick={() => open({ kind: "faculty", fa: "", en: "" })}
            className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-neutral-300 px-4 py-2.5 text-sm text-neutral-600 hover:border-primary-600 hover:text-primary-800"
          >
            <Plus className="size-4" aria-hidden="true" />
            دانشکده‌ی جدید
          </button>
        </div>
      )}

      {data.faculties.length === 0 && <p className="py-10 text-center text-sm text-neutral-400">دانشکده‌ای در محدوده‌ی شما نیست.</p>}

      {data.faculties.map((f) => (
        <Card key={f.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-800">
                <Building2 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-bold text-neutral-900">{f.name.fa}</p>
                <p dir="ltr" className="text-xs text-neutral-500">{f.name.en}</p>
                <p className="mt-1 text-[11px] text-neutral-400">
                  {num.format(f.departments.length)} گروه · {num.format(f.professorCount)} استاد
                </p>
              </div>
            </div>
            {f.canEdit && (
              <div className="flex gap-1">
                <button
                  type="button"
                  title="ویرایش دانشکده"
                  aria-label={`ویرایش ${f.name.fa}`}
                  onClick={() => open({ kind: "faculty", id: f.id, fa: f.name.fa, en: f.name.en })}
                  className="grid size-8 place-items-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  title="حذف دانشکده"
                  aria-label={`حذف ${f.name.fa}`}
                  onClick={() => confirmDelete(removeFaculty, f.id, f.name.fa)}
                  className="grid size-8 place-items-center rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            )}
          </div>

          <ul className="mt-4 flex flex-col gap-2">
            {f.departments.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-neutral-50 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-neutral-800">{d.name.fa}</p>
                  <p dir="ltr" className="text-[11px] text-neutral-500">{d.name.en}</p>
                </div>
                <span className="text-[11px] text-neutral-500">{num.format(d.professorCount)} استاد</span>
                <button
                  type="button"
                  aria-label={`ویرایش ${d.name.fa}`}
                  onClick={() => open({ kind: "department", id: d.id, facultyId: f.id, fa: d.name.fa, en: d.name.en })}
                  className="grid size-8 place-items-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label={`حذف ${d.name.fa}`}
                  onClick={() => confirmDelete(removeDepartment, d.id, d.name.fa)}
                  className="grid size-8 place-items-center rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
            {f.departments.length === 0 && <li className="py-3 text-center text-xs text-neutral-400">هنوز گروهی ثبت نشده است.</li>}
          </ul>

          <button
            type="button"
            onClick={() => open({ kind: "department", facultyId: f.id, fa: "", en: "" })}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            افزودن گروه آموزشی
          </button>
        </Card>
      ))}
    </div>
  );
}