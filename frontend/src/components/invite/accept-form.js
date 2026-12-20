"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { acceptInvite } from "@/app/(site)/invite/[token]/actions";

const fieldCls =
  "mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-100";

export default function AcceptForm({ token, invite }) {
  const [values, setValues] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await acceptInvite(token, values);
      if (res.ok) return setDone(true);
      setErrors(res.errors ?? {});
      setMessage(res.message ?? null);
    });
  }

  if (done) {
    return (
      <div className="py-4 text-center">
        <p className="text-base font-bold text-secondary-800">حساب شما فعال شد.</p>
        <p className="mt-2 text-xs leading-6 text-neutral-500">اکنون می‌توانید با ایمیل و رمز عبور خود وارد شوید.</p>
        <Link href="/login" className="mt-5 inline-block rounded-xl bg-primary-900 px-5 py-2.5 text-sm font-semibold text-white">
          ورود به سامانه
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-extrabold text-neutral-900">سلام، {invite.fullName}</h1>
        <p className="mt-1.5 text-xs leading-6 text-neutral-500">
          برای ورود به سامانه‌ی {invite.faculty} یک رمز عبور انتخاب کنید.
        </p>
      </div>

      <p className="rounded-xl bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-600">
        ایمیل شما: <b dir="ltr">{invite.email}</b>
      </p>
      {message && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{message}</p>}

      <label className="text-xs font-semibold text-neutral-700">
        رمز عبور
        <input
          type="password"
          dir="ltr"
          autoComplete="new-password"
          value={values.password}
          onChange={(e) => setValues({ ...values, password: e.target.value })}
          className={fieldCls}
          aria-invalid={Boolean(errors.password)}
        />
        {errors.password ? (
          <span className="mt-1 block text-[11px] font-normal text-red-600">{errors.password}</span>
        ) : (
          <span className="mt-1 block text-[11px] font-normal text-neutral-400">حداقل ۱۰ نویسه، شامل حرف و عدد</span>
        )}
      </label>

      <label className="text-xs font-semibold text-neutral-700">
        تکرار رمز عبور
        <input
          type="password"
          dir="ltr"
          autoComplete="new-password"
          value={values.confirm}
          onChange={(e) => setValues({ ...values, confirm: e.target.value })}
          className={fieldCls}
          aria-invalid={Boolean(errors.confirm)}
        />
        {errors.confirm && <span className="mt-1 block text-[11px] font-normal text-red-600">{errors.confirm}</span>}
      </label>

      <button type="submit" disabled={pending} className="rounded-xl bg-primary-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
        {pending ? "در حال فعال‌سازی..." : "فعال‌سازی حساب"}
      </button>
    </form>
  );
}