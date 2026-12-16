"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import Button from "@/components/ui/button";
import Card from "@/components/ui/card";
import { VENUE_LABELS, VENUE_TYPES } from "@/lib/publications/validate";
import {
  removePublication,
  savePublication,
} from "@/app/(site)/panel/(app)/publications/actions";
import PublicationForm from "./publication-form";

const fa = new Intl.NumberFormat("fa-IR", { useGrouping: false });
const faGroup = new Intl.NumberFormat("fa-IR");

const selectCls =
  "rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

const APPROVAL = {
  pending_approval: ["در انتظار تأیید", "bg-primary-50 text-primary-800"],
  changes_requested: ["نیازمند اصلاح", "bg-amber-50 text-amber-800"],
  rejected: ["ردشده", "bg-red-50 text-red-700"],
};

function ApprovalBadge({ approval, isLive }) {
  const [label, cls] = APPROVAL[approval.state] ?? [
    approval.state,
    "bg-neutral-100 text-neutral-600",
  ];
  return (
    <span className={`rounded-full px-2.5 py-0.5 ${cls}`}>
      {isLive ? `تغییرات: ${label}` : `منتشر نشده · ${label}`}
    </span>
  );
}

export default function PublicationsView({
  result,
  years,
  filters,
  ownerName,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const dialogRef = useRef(null);
  const [query, setQuery] = useState(filters.q);
  const [editing, setEditing] = useState(null); // null | { pub: Publication | null }
  const [serverErrors, setServerErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);
  const [message, setMessage] = useState(null);
  const [isPending, startTransition] = useTransition();

  // تنها نقطه‌ای که آدرس را عوض می‌کند (مثل صفحه‌ی اصلی: آدرس = منبع حقیقت)
  function updateUrl(changes) {
    const next = { ...filters, ...changes };
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.year) params.set("year", String(next.year));
    if (next.type) params.set("type", next.type);
    if (next.page > 1) params.set("page", String(next.page));
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // debounce جست‌وجو: ۴۰۰ میلی‌ثانیه بعد از آخرین کلید
  useEffect(() => {
    if (query === filters.q) return;
    const id = setTimeout(() => updateUrl({ q: query.trim(), page: 1 }), 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // باز و بسته کردن <dialog> بومی (focus trap و Esc را مرورگر انجام می‌دهد)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (editing && !dialog.open) dialog.showModal();
    if (!editing && dialog.open) dialog.close();
  }, [editing]);

  function openForm(pub) {
    setServerErrors({});
    setEditing({ pub });
  }

  function handleSubmit(values) {
    startTransition(async () => {
      const res = await savePublication(editing.pub?.id ?? null, values);
      if (res.ok) {
        setEditing(null);
        setMessage({
          ok: true,
          text: res.pending
            ? "برای تأیید مدیر ارسال شد."
            : editing.pub
              ? "مقاله ویرایش شد."
              : "مقاله اضافه شد.",
        });
        router.refresh();
      } else {
        setServerErrors(res.errors ?? {});
        if (res.message) setMessage({ ok: false, text: res.message });
      }
    });
  }

  function handleDelete(id) {
    setConfirmId(null);
    startTransition(async () => {
      const res = await removePublication(id);
      setMessage(
        res.ok
          ? { ok: true, text: "مقاله حذف شد." }
          : { ok: false, text: res.message },
      );
      if (res.ok) router.refresh();
    });
  }

  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
  const hasFilters = Boolean(filters.q || filters.year || filters.type);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-neutral-900">
            مقالات و انتشارات
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            {faGroup.format(result.total)} مورد{hasFilters ? " (با فیلتر)" : ""}
            . این مقالات در صفحه‌ی عمومی شما نمایش داده می‌شوند.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {message && (
            <p
              role="status"
              className={`text-xs ${message.ok ? "text-secondary-700" : "text-red-600"}`}
            >
              {message.text}
            </p>
          )}
          <Button type="button" onClick={() => openForm(null)}>
            <Plus className="size-4" aria-hidden="true" />
            افزودن مقاله
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[14rem] flex-1">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="جست‌وجو در مقالات"
            placeholder="جست‌وجو در عنوان، نشریه، DOI، نویسنده…"
            className={`${selectCls} w-full ps-9`}
          />
        </div>
        <select
          aria-label="سال"
          className={selectCls}
          value={filters.year ?? ""}
          onChange={(e) =>
            updateUrl({
              year: e.target.value ? Number(e.target.value) : undefined,
              page: 1,
            })
          }
        >
          <option value="">همه‌ی سال‌ها</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {fa.format(y)}
            </option>
          ))}
        </select>
        <select
          aria-label="نوع انتشار"
          className={selectCls}
          value={filters.type ?? ""}
          onChange={(e) =>
            updateUrl({ type: e.target.value || undefined, page: 1 })
          }
        >
          <option value="">همه‌ی انواع</option>
          {VENUE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {result.items.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-sm text-neutral-500">
            {hasFilters
              ? "مقاله‌ای با این فیلترها پیدا نشد."
              : "هنوز مقاله‌ای ثبت نکرده‌ای. با «افزودن مقاله» شروع کن."}
          </p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {result.items.map((pub) => (
            <li
              key={pub.id}
              className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-card"
            >
              <span className="w-14 shrink-0 pt-0.5 text-2xl font-black leading-none text-neutral-300">
                {fa.format(pub.year)}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  dir="auto"
                  className="text-[15px] font-bold leading-7 text-neutral-900"
                >
                  {pub.title}
                </p>
                <p dir="auto" className="text-xs text-neutral-500">
                  {pub.venue}
                  {pub.doi && <span dir="ltr"> · DOI: {pub.doi}</span>}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-neutral-600">
                    {VENUE_LABELS[pub.venueType]}
                  </span>
                  {pub.openAccess && (
                    <span className="rounded-full bg-secondary-50 px-2.5 py-0.5 text-secondary-700">
                      دسترسی آزاد
                    </span>
                  )}
                  {pub.citationsCount != null && (
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-neutral-600">
                      {faGroup.format(pub.citationsCount)} ارجاع
                    </span>
                  )}
                  {pub.approval && (
                    <ApprovalBadge
                      approval={pub.approval}
                      isLive={pub.isLive}
                    />
                  )}
                </div>
                {pub.approval?.reviewNote && (
                  <p className="mt-2 text-[11px] leading-6 text-amber-800">
                    توضیح بازبین: {pub.approval.reviewNote}
                  </p>
                )}
                {pub.approval && pub.isLive && (
                  <p className="mt-1 text-[11px] text-neutral-500">
                    نسخه‌ی قبلی مقاله تا تأیید در سایت می‌ماند.
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-start gap-1">
                <button
                  type="button"
                  title="ویرایش"
                  aria-label={`ویرایش ${pub.title}`}
                  onClick={() => openForm(pub)}
                  className="grid size-8 place-items-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                >
                  <Pencil className="size-4" />
                </button>
                {confirmId === pub.id ? (
                  <button
                    type="button"
                    autoFocus
                    onClick={() => handleDelete(pub.id)}
                    onBlur={() => setConfirmId(null)}
                    className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-semibold text-white"
                  >
                    حذف شود؟
                  </button>
                ) : (
                  <button
                    type="button"
                    title="حذف"
                    aria-label={`حذف ${pub.title}`}
                    onClick={() => setConfirmId(pub.id)}
                    className="grid size-8 place-items-center rounded-lg text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="صفحه‌بندی"
          className="flex items-center justify-center gap-3 text-sm"
        >
          <Button
            type="button"
            variant="outlined"
            size="sm"
            disabled={result.page <= 1}
            onClick={() => updateUrl({ page: result.page - 1 })}
          >
            قبلی
          </Button>
          <span className="text-xs text-neutral-500">
            صفحه‌ی {fa.format(result.page)} از {fa.format(totalPages)}
          </span>
          <Button
            type="button"
            variant="outlined"
            size="sm"
            disabled={result.page >= totalPages}
            onClick={() => updateUrl({ page: result.page + 1 })}
          >
            بعدی
          </Button>
        </nav>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setEditing(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setEditing(null); // کلیک روی پس‌زمینه
        }}
        className="m-auto w-[min(44rem,calc(100vw-2rem))] rounded-2xl p-0 shadow-2xl backdrop:bg-black/40"
      >
        <div className="max-h-[88vh] overflow-y-auto p-6">
          {editing && (
            <PublicationForm
              key={editing.pub?.id ?? "new"}
              publication={editing.pub}
              ownerName={ownerName}
              pending={isPending}
              serverErrors={serverErrors}
              onSubmit={handleSubmit}
              onCancel={() => setEditing(null)}
            />
          )}
        </div>
      </dialog>
    </div>
  );
}
