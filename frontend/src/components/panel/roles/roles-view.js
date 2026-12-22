"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Copy, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import Card from "@/components/ui/card";
import { PERMISSIONS, PERMISSION_GROUPS, SCOPE_LABELS } from "@/lib/permissions-registry";
import { copyRole, removeRole, submitRole } from "@/app/(site)/panel/(app)/users/roles/actions";

const num = new Intl.NumberFormat("fa-IR");
const fieldCls =
  "mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-100";
const SCOPE_OPTIONS = ["SELF", "GLOBAL", "FACULTY", "DEPARTMENT"];
const EMPTY = { name: "", description: "", scopeTypes: ["FACULTY"], permissions: [], system: false, locked: false, userCount: 0 };

const compatible = (code, scopeTypes) => PERMISSIONS[code].scopeTypes.some((s) => scopeTypes.includes(s));

export default function RolesView({ roles }) {
  const dialogRef = useRef(null);
  const [editor, setEditor] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null); // پیام داخل dialog
  const [notice, setNotice] = useState(null); // پیام بالای صفحه { ok, text }
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (editor && !dlg.open) dlg.showModal();
    if (!editor && dlg.open) dlg.close();
  }, [editor]);

  // برای خواندن در JSX: هیچ‌وقت null نیست (React Compiler ممکن است خواندن‌ها را از زیر شرط بیرون بکشد)
  const form = editor ?? EMPTY;
  const readOnly = form.locked;

  function openEditor(role) {
    setEditor(role ? { ...role, permissions: [...role.permissions], scopeTypes: [...role.scopeTypes] } : { ...EMPTY });
    setErrors({});
    setMessage(null);
  }

  function toggleScope(scope) {
    setEditor((prev) => {
      let next;
      if (scope === "SELF") next = prev.scopeTypes.includes("SELF") ? [] : ["SELF"]; // با بقیه ترکیب نمی‌شود
      else {
        const base = prev.scopeTypes.filter((s) => s !== "SELF");
        next = base.includes(scope) ? base.filter((s) => s !== scope) : [...base, scope];
      }
      // دسترسی‌هایی که با محدوده‌ی جدید نمی‌خوانند برداشته می‌شوند
      return { ...prev, scopeTypes: next, permissions: prev.permissions.filter((c) => compatible(c, next)) };
    });
  }

  function togglePermission(code) {
    setEditor((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(code)
        ? prev.permissions.filter((c) => c !== code)
        : [...prev.permissions, code],
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (form.id && form.userCount > 0) {
      const ok = window.confirm(`این تغییر روی ${num.format(form.userCount)} کاربر اثر می‌گذارد. ادامه می‌دهید؟`);
      if (!ok) return;
    }
    setMessage(null);
    startTransition(async () => {
      const res = await submitRole({
        id: form.id,
        name: form.name,
        description: form.description,
        scopeTypes: form.scopeTypes,
        permissions: form.permissions,
      });
      if (res.ok) {
        setEditor(null);
        setNotice({ ok: true, text: "نقش ذخیره شد." });
      } else {
        setErrors(res.errors ?? {});
        setMessage(res.message ?? "لطفاً خطاهای فرم را اصلاح کنید.");
      }
    });
  }

  function act(action, id, okText) {
    startTransition(async () => {
      const res = await action(id);
      setNotice({ ok: res.ok, text: res.ok ? okText : res.message });
    });
  }

  function handleDelete(role) {
    if (!window.confirm(`نقش «${role.name}» حذف شود؟`)) return;
    act(removeRole, role.id, "نقش حذف شد.");
  }

  return (
    <div className="flex flex-col gap-5">
      {notice && (
        <p
          role={notice.ok ? "status" : "alert"}
          className={`rounded-xl px-4 py-3 text-sm ${notice.ok ? "bg-secondary-50 text-secondary-800" : "bg-red-50 text-red-700"}`}
        >
          {notice.text}
        </p>
      )}

      <div>
        <button
          type="button"
          onClick={() => openEditor(null)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-neutral-300 px-4 py-2.5 text-sm text-neutral-600 hover:border-primary-600 hover:text-primary-800"
        >
          <Plus className="size-4" aria-hidden="true" />
          نقش جدید
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {roles.map((role) => (
          <Card key={role.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-base font-bold text-neutral-900">
                  {role.name}
                  {role.system && (
                    <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-medium text-primary-800">سیستمی</span>
                  )}
                  {role.locked && <Lock className="size-3.5 text-neutral-400" aria-label="قفل" />}
                </p>
                {role.description && <p className="mt-1.5 text-xs leading-6 text-neutral-500">{role.description}</p>}
                <p className="mt-2 text-[11px] text-neutral-400">
                  محدوده: {role.scopeTypes.map((s) => SCOPE_LABELS[s]).join("، ")} · {num.format(role.permissions.length)} دسترسی ·{" "}
                  {num.format(role.userCount)} کاربر
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  title={role.locked ? "مشاهده" : "ویرایش"}
                  aria-label={`${role.locked ? "مشاهده" : "ویرایش"} ${role.name}`}
                  onClick={() => openEditor(role)}
                  className="grid size-8 place-items-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                >
                  {role.locked ? <Lock className="size-4" /> : <Pencil className="size-4" />}
                </button>
                <button
                  type="button"
                  title="کپی نقش"
                  aria-label={`کپی ${role.name}`}
                  disabled={pending}
                  onClick={() => act(copyRole, role.id, "کپی ساخته شد.")}
                  className="grid size-8 place-items-center rounded-lg text-neutral-500 hover:bg-neutral-100 disabled:opacity-50"
                >
                  <Copy className="size-4" />
                </button>
                {!role.system && (
                  <button
                    type="button"
                    title="حذف نقش"
                    aria-label={`حذف ${role.name}`}
                    disabled={pending}
                    onClick={() => handleDelete(role)}
                    className="grid size-8 place-items-center rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setEditor(null)}
        onClick={(event) => event.target === event.currentTarget && setEditor(null)}
        className="m-auto max-h-[90vh] w-[min(44rem,94vw)] overflow-y-auto rounded-2xl p-0 shadow-2xl backdrop:bg-black/40"
      >
        {editor && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-6">
            <h2 className="text-lg font-extrabold text-neutral-900">
              {readOnly ? "مشاهده‌ی نقش" : form.id ? "ویرایش نقش" : "نقش جدید"}
            </h2>

            {readOnly && (
              <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs leading-6 text-amber-900">
                این نقش قفل است تا مدیر کل ناخواسته خودش را از سامانه بیرون نکند. برای تغییر، از آن کپی بگیرید.
              </p>
            )}
            {form.system && !readOnly && (
              <p className="rounded-xl bg-primary-50 px-3.5 py-2.5 text-xs leading-6 text-primary-900">
                نام و محدوده‌ی نقش‌های سیستمی ثابت است؛ فقط دسترسی‌هایشان را می‌توانید تغییر دهید.
              </p>
            )}
            {message && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{message}</p>}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-neutral-700">
                نام نقش
                <input
                  value={form.name}
                  disabled={form.system}
                  onChange={(event) => setEditor({ ...form, name: event.target.value })}
                  className={`${fieldCls} disabled:bg-neutral-50 disabled:text-neutral-500`}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="mt-1 block text-[11px] font-normal text-red-600">{errors.name}</span>}
              </label>
              <label className="text-xs font-semibold text-neutral-700">
                توضیح
                <input
                  value={form.description}
                  disabled={form.system}
                  onChange={(event) => setEditor({ ...form, description: event.target.value })}
                  className={`${fieldCls} disabled:bg-neutral-50 disabled:text-neutral-500`}
                />
                {errors.description && <span className="mt-1 block text-[11px] font-normal text-red-600">{errors.description}</span>}
              </label>
            </div>

            <fieldset>
              <legend className="text-xs font-semibold text-neutral-700">محدوده‌هایی که این نقش می‌تواند در آن‌ها داده شود</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {SCOPE_OPTIONS.map((s) => {
                  const on = form.scopeTypes.includes(s);
                  const fixed = form.system;
                  return (
                    <label
                      key={s}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs ${
                        on ? "border-primary-600 bg-primary-50 text-primary-900" : "border-neutral-200 text-neutral-600"
                      } ${fixed ? "opacity-70" : "cursor-pointer"}`}
                    >
                      <input type="checkbox" checked={on} disabled={fixed} onChange={() => toggleScope(s)} className="size-3.5" />
                      {SCOPE_LABELS[s]}
                    </label>
                  );
                })}
              </div>
              {errors.scopeTypes && <p className="mt-1 text-[11px] text-red-600">{errors.scopeTypes}</p>}
            </fieldset>

            <fieldset>
              <legend className="text-xs font-semibold text-neutral-700">دسترسی‌ها</legend>
              {errors.permissions && <p className="mt-1 text-[11px] text-red-600">{errors.permissions}</p>}
              <div className="mt-2 flex flex-col gap-4">
                {PERMISSION_GROUPS.map((group) => {
                  const items = Object.entries(PERMISSIONS).filter(([, p]) => p.group === group.id);
                  if (items.length === 0) return null;
                  return (
                    <div key={group.id}>
                      <p className="mb-1.5 text-[11px] font-semibold text-neutral-400">{group.label}</p>
                      <ul className="flex flex-col gap-1.5">
                        {items.map(([code, p]) => {
                          const ok = compatible(code, form.scopeTypes);
                          const checked = form.permissions.includes(code);
                          return (
                            <li key={code}>
                              <label
                                className={`flex items-start gap-3 rounded-xl px-3.5 py-2.5 ${
                                  ok && !readOnly ? "cursor-pointer hover:bg-neutral-50" : "opacity-60"
                                } ${checked ? "bg-primary-50/50" : ""}`}
                                title={ok ? undefined : "با محدوده‌ی انتخاب‌شده سازگار نیست"}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={readOnly || !ok}
                                  onChange={() => togglePermission(code)}
                                  className="mt-1 size-4"
                                />
                                <span className="min-w-0 text-sm text-neutral-800">
                                  {p.label}
                                  {p.hint && <span className="block text-[11px] text-neutral-400">{p.hint}</span>}
                                  <span dir="ltr" className="block text-[10px] text-neutral-300">{code}</span>
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex gap-2">
              {!readOnly && (
                <button type="submit" disabled={pending} className="rounded-xl bg-primary-900 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                  {pending ? "در حال ذخیره..." : "ذخیره"}
                </button>
              )}
              <button type="button" onClick={() => setEditor(null)} className="rounded-xl px-4 py-2.5 text-sm text-neutral-600 hover:bg-neutral-100">
                {readOnly ? "بستن" : "انصراف"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}