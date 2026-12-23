"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import Card from "@/components/ui/card";
import { SCOPE_LABELS } from "@/lib/permissions-registry";
import { assignUserRole, revokeUserRole, toggleUser } from "@/app/(site)/panel/(app)/users/actions";

const fieldCls =
  "mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-100 disabled:bg-neutral-50";
const EMPTY = { userId: "", userName: "", roleId: "", scopeKey: "" };

export default function UsersView({ data }) {
  const dialogRef = useRef(null);
  const [assign, setAssign] = useState(null);
  const [message, setMessage] = useState(null); // پیام داخل dialog
  const [notice, setNotice] = useState(null); // { ok, text }
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (assign && !dlg.open) dlg.showModal();
    if (!assign && dlg.open) dlg.close();
  }, [assign]);

  // هیچ‌وقت null نیست (React Compiler ممکن است خواندن‌ها را از زیر شرط بیرون بکشد)
  const form = assign ?? EMPTY;
  const role = data.roles.find((r) => r.id === form.roleId);

  // گزینه‌های محدوده فقط از نوع‌های مجاز همین نقش ساخته می‌شوند
  const scopeOptions = (role?.scopeTypes ?? []).flatMap((type) => {
    if (type === "GLOBAL") return [{ key: "GLOBAL:", type, id: "", label: SCOPE_LABELS.GLOBAL }];
    if (type === "SELF") return [{ key: "SELF:", type, id: "", label: SCOPE_LABELS.SELF }];
    if (type === "FACULTY") return data.faculties.map((f) => ({ key: `FACULTY:${f.id}`, type, id: f.id, label: `دانشکده: ${f.name}` }));
    return data.departments.map((d) => ({ key: `DEPARTMENT:${d.id}`, type, id: d.id, label: `گروه: ${d.name} (${d.faculty})` }));
  });

  function run(action, payload, okText, onOk) {
    startTransition(async () => {
      const res = await action(payload);
      if (res.ok) {
        setNotice({ ok: true, text: okText });
        onOk?.();
      } else if (assign) {
        setMessage(res.message ?? "عملیات انجام نشد.");
      } else {
        setNotice({ ok: false, text: res.message ?? "عملیات انجام نشد." });
      }
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const option = scopeOptions.find((o) => o.key === form.scopeKey);
    if (!role || !option) return setMessage("نقش و محدوده را انتخاب کنید.");
    setMessage(null);
    run(assignUserRole, { userId: form.userId, roleId: form.roleId, scopeType: option.type, scopeId: option.id }, "نقش داده شد.", () =>
      setAssign(null),
    );
  }

  function revoke(user, a) {
    if (!window.confirm(`نقش «${a.roleName}» از «${user.displayName}» گرفته شود؟`)) return;
    run(revokeUserRole, { userId: user.id, roleId: a.roleId, scopeKey: a.scopeKey }, "نقش برداشته شد.");
  }

  function flip(user) {
    if (user.active && !window.confirm(`حساب «${user.displayName}» غیرفعال شود؟ دیگر هیچ دسترسی‌ای نخواهد داشت.`)) return;
    startTransition(async () => {
      const res = await toggleUser(user.id, !user.active);
      setNotice({ ok: res.ok, text: res.ok ? "وضعیت حساب تغییر کرد." : res.message });
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {notice && (
        <p
          role={notice.ok ? "status" : "alert"}
          className={`rounded-xl px-4 py-3 text-sm ${notice.ok ? "bg-secondary-50 text-secondary-800" : "bg-red-50 text-red-700"}`}
        >
          {notice.text}
        </p>
      )}

      {data.users.map((user) => (
        <Card key={user.id}>
          <div className={`flex flex-wrap items-start justify-between gap-3 ${user.active ? "" : "opacity-60"}`}>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-base font-bold text-neutral-900">
                {user.displayName}
                {user.isSelf && <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-medium text-primary-800">شما</span>}
                {!user.active && <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-500">غیرفعال</span>}
              </p>
              <p dir="ltr" className="mt-0.5 text-start text-xs text-neutral-500">{user.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setAssign({ userId: user.id, userName: user.displayName, roleId: "", scopeKey: "" });
                  setMessage(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                افزودن نقش
              </button>
              {!user.isSelf && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => flip(user)}
                  className={`text-xs font-semibold hover:underline disabled:opacity-50 ${user.active ? "text-red-600" : "text-secondary-700"}`}
                >
                  {user.active ? "غیرفعال‌کردن" : "فعال‌کردن"}
                </button>
              )}
            </div>
          </div>

          <ul className="mt-3 flex flex-wrap gap-2">
            {user.assignments.length === 0 && <li className="text-xs text-neutral-400">هنوز نقشی ندارد.</li>}
            {user.assignments.map((a) => (
              <li key={`${a.roleId}-${a.scopeKey}`} className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 py-1 pe-1.5 ps-3.5 text-xs text-neutral-700">
                <b className="font-semibold">{a.roleName}</b>
                <span className="text-neutral-400">·</span>
                {a.scopeLabel}
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => revoke(user, a)}
                  aria-label={`برداشتن نقش ${a.roleName}`}
                  className="grid size-5 place-items-center rounded-full text-neutral-400 hover:bg-neutral-200 hover:text-red-600 disabled:opacity-50"
                >
                  <X className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      ))}

      <dialog
        ref={dialogRef}
        onClose={() => setAssign(null)}
        onClick={(event) => event.target === event.currentTarget && setAssign(null)}
        className="m-auto w-[min(32rem,92vw)] rounded-2xl p-0 shadow-2xl backdrop:bg-black/40"
      >
        {assign && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
            <h2 className="text-lg font-extrabold text-neutral-900">افزودن نقش به «{form.userName}»</h2>
            {message && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{message}</p>}

            <label className="text-xs font-semibold text-neutral-700">
              نقش
              <select
                value={form.roleId}
                onChange={(event) => setAssign({ ...form, roleId: event.target.value, scopeKey: "" })}
                className={fieldCls}
              >
                <option value="">انتخاب کنید</option>
                {data.roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </label>

            <label className="text-xs font-semibold text-neutral-700">
              محدوده
              <select
                value={form.scopeKey}
                disabled={!role}
                onChange={(event) => setAssign({ ...form, scopeKey: event.target.value })}
                className={fieldCls}
              >
                <option value="">{role ? "انتخاب کنید" : "ابتدا نقش را انتخاب کنید"}</option>
                {scopeOptions.map((o) => (
                  <option key={o.key} value={o.key}>{o.label}</option>
                ))}
              </select>
            </label>

            <div className="flex gap-2">
              <button type="submit" disabled={pending} className="rounded-xl bg-primary-900 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                {pending ? "در حال ذخیره..." : "ذخیره"}
              </button>
              <button type="button" onClick={() => setAssign(null)} className="rounded-xl px-4 py-2.5 text-sm text-neutral-600 hover:bg-neutral-100">
                انصراف
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}