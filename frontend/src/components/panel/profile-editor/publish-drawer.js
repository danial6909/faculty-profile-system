"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  X,
} from "lucide-react";
import Button from "@/components/ui/button";
import { reviewDocument } from "@/lib/profile/validate";
import { computeCompletion } from "@/lib/profile/completion";

const TABS = [
  { id: "publish", label: "انتشار" },
  { id: "completion", label: "تکمیل پروفایل" },
  { id: "history", label: "تاریخچه" },
];
const LOCALE_NAME = { fa: "فارسی", en: "English" };
const STATUS_LABEL = {
  published: "منتشرشده",
  superseded: "قدیمی",
  pending_approval: "در انتظار تأیید",
  changes_requested: "نیازمند اصلاح",
  rejected: "ردشده",
};
const dateFmt = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
});

function Ring({ percent, size = 72 }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`${percent} درصد`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth="8"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--b)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - percent / 100)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dashoffset .6s ease" }}
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-neutral-900 text-[15px] font-extrabold"
      >
        {percent}٪
      </text>
    </svg>
  );
}

function GoButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-brand ring-1 ring-neutral-200 hover:ring-brand"
    >
      برو به
      <ArrowLeft className="size-3" aria-hidden="true" />
    </button>
  );
}

export default function PublishDrawer({
  open,
  onClose,
  initialTab = "publish",
  doc,
  context,
  policy,
  publishedNo,
  dirty,
  versions,
  pending,
  onSubmit,
  onRestore,
  onGoTo,
  needsApproval,
}) {
  const [tab, setTab] = useState(initialTab);
  const [note, setNote] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const review = useMemo(
    () => reviewDocument(doc, context, policy),
    [doc, context, policy],
  );
  const completion = useMemo(
    () => computeCompletion(doc, context),
    [doc, context],
  );
  const requiredNames = policy.requiredForPublish
    .map((l) => LOCALE_NAME[l])
    .join(" و ");
  const canSubmit = review.blocking.length === 0 && !pending;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="انتشار و تکمیل پروفایل"
            dir="rtl"
            className="fixed inset-y-0 left-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl"
            style={{ "--b": doc.theme.primaryColor }}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <div role="tablist" className="flex gap-1">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    onClick={() => setTab(t.id)}
                    className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                      tab === t.id
                        ? "bg-neutral-900 font-semibold text-white"
                        : "text-neutral-600 hover:bg-neutral-100"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                autoFocus
                onClick={onClose}
                aria-label="بستن"
                className="grid size-8 place-items-center rounded-lg text-neutral-500 hover:bg-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {tab === "publish" && (
                <div className="flex flex-col gap-5">
                  <p className="rounded-xl bg-neutral-50 p-3.5 text-xs leading-6 text-neutral-600">
                    طبق تنظیمات دانشگاه، برای انتشار باید این زبان‌ها کامل
                    باشند: <b>{requiredNames}</b>.
                    {publishedNo != null && (
                      <> نسخه‌ی منتشرشده‌ی فعلی: {publishedNo}.</>
                    )}
                  </p>
                  {needsApproval && (
                    <p className="rounded-xl bg-primary-50 p-3.5 text-xs leading-6 text-primary-900">
                      تغییرات شما پس از بررسی و تأیید مدیر منتشر می‌شود. تا آن
                      زمان نسخه‌ی فعلی در سایت عمومی باقی می‌ماند.
                    </p>
                  )}
                  {review.blocking.length === 0 ? (
                    <p className="flex items-center gap-2 rounded-xl bg-secondary-50 p-3.5 text-sm font-medium text-secondary-700">
                      <CheckCircle2
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                      همه‌ی بخش‌های لازم کامل‌اند و می‌توانی منتشر کنی.
                    </p>
                  ) : (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5">
                      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-900">
                        <AlertTriangle
                          className="size-4 shrink-0"
                          aria-hidden="true"
                        />
                        {review.blocking.length} مورد مانع انتشار است
                      </p>
                      <ul className="flex flex-col gap-2">
                        {review.blocking.map((issue, i) => (
                          <li
                            key={i}
                            className="flex items-start justify-between gap-2 text-xs leading-6 text-amber-900"
                          >
                            <span>{issue.message}</span>
                            <GoButton
                              onClick={() => onGoTo(issue.locale, issue.target)}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {review.optional.length > 0 && (
                    <details className="rounded-xl border border-neutral-200 p-3.5">
                      <summary className="cursor-pointer text-xs font-semibold text-neutral-700">
                        {review.optional.length} مورد ترجمه‌نشده (اختیاری؛ در آن
                        زبان نمایش داده نمی‌شود)
                      </summary>
                      <ul className="mt-3 flex flex-col gap-2">
                        {review.optional.map((issue, i) => (
                          <li
                            key={i}
                            className="flex items-start justify-between gap-2 text-xs leading-6 text-neutral-600"
                          >
                            <span>{issue.message}</span>
                            <GoButton
                              onClick={() => onGoTo(issue.locale, issue.target)}
                            />
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}

                  <label className="flex flex-col gap-1.5 text-xs text-neutral-600">
                    توضیح این نسخه (اختیاری)
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={3}
                      maxLength={500}
                      className="rounded-xl border border-neutral-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    />
                  </label>

                  {dirty && (
                    <p className="text-[11px] text-amber-700">
                      تغییرات ذخیره‌نشده هم قبل از انتشار خودکار ذخیره می‌شوند.
                    </p>
                  )}
                  <Button
                    type="button"
                    disabled={!canSubmit}
                    onClick={() => {
                      onSubmit(note);
                      setNote("");
                    }}
                  >
                    {pending
                      ? "در حال ارسال..."
                      : needsApproval
                        ? "ارسال برای تأیید"
                        : "انتشار"}
                  </Button>
                </div>
              )}

              {tab === "completion" && (
                <div className="flex flex-col gap-5">
                  <div className="flex items-center gap-4 rounded-2xl bg-neutral-50 p-4">
                    <Ring percent={completion.percent} />
                    <div className="text-xs leading-7 text-neutral-600">
                      <p className="text-sm font-bold text-neutral-900">
                        تکمیل پروفایل
                      </p>
                      فارسی: {completion.locales.fa.percent}٪ · English:{" "}
                      {completion.locales.en.percent}٪
                    </div>
                  </div>

                  <ul className="flex flex-col gap-3">
                    {completion.sections.map((s) => (
                      <li
                        key={s.key}
                        className="rounded-xl border border-neutral-200 p-3.5"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold text-neutral-800">
                            {s.label}
                          </span>
                          <span className="text-xs text-neutral-500">
                            {s.percent}٪
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100">
                          <div
                            className="h-full rounded-full bg-brand transition-[width] duration-500"
                            style={{ width: `${s.percent}%` }}
                          />
                        </div>
                        {s.missing.length > 0 && (
                          <ul className="mt-3 flex flex-col gap-2">
                            {s.missing.map((m, i) => (
                              <li
                                key={i}
                                className="flex items-start justify-between gap-2 text-xs leading-6 text-neutral-600"
                              >
                                <span>{m.message}</span>
                                {m.target && (
                                  <GoButton
                                    onClick={() => onGoTo(m.locale, m.target)}
                                  />
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {tab === "history" && (
                <div className="flex flex-col gap-3">
                  {versions.length === 0 && (
                    <p className="text-sm text-neutral-500">
                      هنوز نسخه‌ای منتشر نشده است.
                    </p>
                  )}
                  {versions.map((v) => (
                    <div
                      key={v.versionId}
                      className="rounded-xl border border-neutral-200 p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-neutral-900">
                          نسخه‌ی {v.versionNo}
                        </p>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            v.status === "published"
                              ? "bg-secondary-50 text-secondary-700"
                              : "bg-neutral-100 text-neutral-500"
                          }`}
                        >
                          {STATUS_LABEL[v.status] ?? v.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-neutral-500">
                        {dateFmt.format(new Date(v.createdAt))} · {v.createdBy}
                      </p>
                      {v.note && (
                        <p className="mt-2 text-xs leading-6 text-neutral-600">
                          {v.note}
                        </p>
                      )}
                      {v.reviewNote && (
                        <p className="mt-1 text-xs leading-6 text-amber-800">
                          توضیح بازبین: {v.reviewNote}
                        </p>
                      )}
                      <div className="mt-3">
                        {confirmId === v.versionId ? (
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="text-amber-800">
                              پیش‌نویس فعلی (و تغییرات ذخیره‌نشده) جایگزین
                              می‌شود.
                            </span>
                            <button
                              type="button"
                              className="rounded-md bg-amber-600 px-2.5 py-1 font-semibold text-white"
                              onClick={() => {
                                setConfirmId(null);
                                onRestore(v.versionId);
                              }}
                            >
                              بازگردانی
                            </button>
                            <button
                              type="button"
                              className="text-neutral-500"
                              onClick={() => setConfirmId(null)}
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmId(v.versionId)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:underline"
                          >
                            <RotateCcw className="size-3" aria-hidden="true" />
                            بازگردانی به پیش‌نویس
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
