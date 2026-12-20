"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Check, Copy, UserPlus } from "lucide-react";
import { inviteProfessor } from "@/app/(site)/panel/(app)/professors/actions";

const fieldCls =
  "w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-100";

function Field({ label, error, children }) {
  return (
    <label className="text-xs font-semibold text-neutral-700">
      {label}
      <span className="mt-1.5 block">{children}</span>
      {error && <span className="mt-1 block text-[11px] font-normal text-red-600">{error}</span>}
    </label>
  );
}

export default function InviteProfessor({ options }) {
  const dialogRef = useRef(null);
  const linkRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [result, setResult] = useState(null); // { link, email } بعد از ساخت موفق
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);

  const departments = options.find((f) => f.id === values.facultyId)?.departments ?? [];
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value, ...(key === "facultyId" ? { departmentId: "" } : {}) }));

  function openDialog() {
    setValues({
      fullNameFa: "",
      fullNameEn: "",
      email: "",
      facultyId: options.length === 1 ? options[0].id : "",
      departmentId: "",
    });
    setErrors({});
    setMessage(null);
    setResult(null);
    setCopied(false);
    setOpen(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await inviteProfessor(values);
      if (res.ok) {
        setResult({ link: res.link, email: res.email });
      } else {
        setErrors(res.errors ?? {});
        setMessage(res.message ?? "لطفاً خطاهای فرم را اصلاح کنید.");
      }
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.link);
      setCopied(true);
    } catch {
      // clipboard فقط در https یا localhost کار می‌کند؛ در غیر این‌صورت متن را انتخاب می‌کنیم
      linkRef.current?.select();
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="inline-flex items-center gap-1.5 rounded-xl bg-primary-900 px-4 py-2.5 text-sm font-semibold text-white"
      >
        <UserPlus className="size-4" aria-hidden="true" />
        دعوت استاد
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        className="m-auto w-[min(34rem,92vw)] rounded-2xl p-0 shadow-2xl backdrop:bg-black/40"
      >
        {open && !result && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
            <h2 className="text-lg font-extrabold text-neutral-900">دعوت استاد جدید</h2>
            {message && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{message}</p>}

            <Field label="نام و نام‌خانوادگی (فارسی)" error={errors.fullNameFa}>
              <input autoFocus dir="rtl" value={values.fullNameFa} onChange={set("fullNameFa")} className={fieldCls} />
            </Field>
            <Field label="نام و نام‌خانوادگی (انگلیسی)" error={errors.fullNameEn}>
              <input dir="ltr" value={values.fullNameEn} onChange={set("fullNameEn")} className={fieldCls} />
            </Field>
            <Field label="ایمیل" error={errors.email}>
              <input type="email" dir="ltr" value={values.email} onChange={set("email")} className={fieldCls} />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="دانشکده" error={errors.facultyId}>
                <select value={values.facultyId} onChange={set("facultyId")} className={fieldCls}>
                  <option value="">انتخاب کنید</option>
                  {options.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </Field>
              <Field label="گروه آموزشی" error={errors.departmentId}>
                <select value={values.departmentId} onChange={set("departmentId")} disabled={!values.facultyId} className={fieldCls}>
                  <option value="">انتخاب کنید</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </Field>
            </div>

            <div className="flex gap-2">
              <button type="submit" disabled={pending} className="rounded-xl bg-primary-900 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                {pending ? "در حال ساخت..." : "ساخت لینک دعوت"}
              </button>
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl px-4 py-2.5 text-sm text-neutral-600 hover:bg-neutral-100">
                انصراف
              </button>
            </div>
          </form>
        )}

        {open && result && (
          <div className="flex flex-col gap-4 p-6">
            <h2 className="text-lg font-extrabold text-neutral-900">دعوت ساخته شد</h2>
            <p className="text-xs leading-6 text-neutral-600">
              لینک زیر را برای <b dir="ltr">{result.email}</b> بفرستید. این لینک فقط همین‌جا و یک بار نمایش داده می‌شود،
              یک‌بارمصرف است و ۷ روز اعتبار دارد.
            </p>
            <div className="flex gap-2">
              <input
                ref={linkRef}
                readOnly
                dir="ltr"
                value={result.link}
                onFocus={(e) => e.target.select()}
                className={`${fieldCls} flex-1 text-xs`}
                aria-label="لینک دعوت"
              />
              <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 px-3.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50">
                {copied ? <Check className="size-4 text-secondary-700" /> : <Copy className="size-4" />}
                {copied ? "کپی شد" : "کپی"}
              </button>
            </div>
            <p className="text-[11px] text-neutral-400">در نسخه‌ی واقعی این لینک خودکار با ایمیل ارسال می‌شود.</p>
            <button type="button" onClick={() => setOpen(false)} className="self-start rounded-xl bg-primary-900 px-5 py-2.5 text-sm font-semibold text-white">
              بستن
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}