"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, MessageSquareWarning, X } from "lucide-react";
import Button from "@/components/ui/button";
import Card from "@/components/ui/card";
import { decideReview } from "@/app/(site)/panel/(app)/review/actions";
import ReviewPreview from "./review-preview";

const num = new Intl.NumberFormat("fa-IR");
const dateFmt = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Tehran",
});

const KIND = {
  added: { label: "افزوده", cls: "bg-secondary-50 text-secondary-700" },
  removed: { label: "حذف‌شده", cls: "bg-red-50 text-red-700" },
  changed: { label: "تغییر", cls: "bg-amber-50 text-amber-800" },
};

const DECISIONS = {
  approve: {
    title: "تأیید و انتشار",
    need: false,
    placeholder: "توضیح (اختیاری)",
    confirm: "تأیید و انتشار",
  },
  changes: {
    title: "درخواست اصلاح",
    need: true,
    placeholder: "چه چیزی باید اصلاح شود؟",
    confirm: "ارسال درخواست اصلاح",
  },
  reject: {
    title: "رد درخواست",
    need: true,
    placeholder: "دلیل رد را بنویس",
    confirm: "رد درخواست",
  },
};

const STATUS_NOTE = {
  published: "این درخواست تأیید و منتشر شده است.",
  rejected: "این درخواست رد شده است.",
  changes_requested: "برای این درخواست اصلاح خواسته شده است.",
  superseded: "این درخواست با ارسال جدیدی جایگزین شده است.",
};

// تغییرات را بر اساس بخش دسته‌بندی می‌کند (ترتیب اولین ظاهر شدن حفظ می‌شود)
function groupBySection(changes) {
  const groups = [];
  for (const c of changes) {
    let g = groups.find((x) => x.section === c.section);
    if (!g) groups.push((g = { section: c.section, items: [] }));
    g.items.push(c);
  }
  return groups;
}

function Side({ title, value, tone }) {
  return (
    <div className={`rounded-xl p-3 ${tone}`}>
      <p className="mb-1 text-[10px] font-semibold opacity-70">{title}</p>
      <p
        dir="auto"
        className="whitespace-pre-line break-words text-xs leading-6"
      >
        {value || <span className="opacity-50">(خالی)</span>}
      </p>
    </div>
  );
}

export default function ReviewDetail({ request, preview }) {
  const router = useRouter();
  const [view, setView] = useState("changes"); // changes | preview
  const [decision, setDecision] = useState(null); // null | approve | changes | reject
  const [note, setNote] = useState("");
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();

  const groups = groupBySection(request.changes);
  const open = request.status === "pending_approval";
  const cfg = decision ? DECISIONS[decision] : null;

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await decideReview(request.versionId, decision, note);
      if (result.ok) {
        router.push("/panel/review");
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/panel/review"
        className="inline-flex w-fit items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900"
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
        بازگشت به فهرست
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-neutral-900">
          {request.professor.fullName}
        </h1>
        <p className="mt-1.5 text-xs text-neutral-500">
          {request.professor.faculty} · {request.professor.department}
          {request.versionNo != null && (
            <> · نسخه‌ی {num.format(request.versionNo)}</>
          )}{" "}
          · {dateFmt.format(new Date(request.submittedAt))}
        </p>
        {request.kind === "publication" && (
          <p
            dir="auto"
            className="mt-3 rounded-xl bg-primary-50 p-3.5 text-sm font-semibold leading-7 text-primary-900"
          >
            {request.isNew ? "مقاله‌ی جدید" : "ویرایش مقاله"}: {request.title}
          </p>
        )}
        {request.note && (
          <p className="mt-3 rounded-xl bg-neutral-100 p-3.5 text-xs leading-6 text-neutral-700">
            <b>توضیح استاد:</b> {request.note}
          </p>
        )}
      </div>

      {!open && (
        <p className="rounded-xl border border-neutral-200 bg-white p-4 text-sm text-neutral-600">
          {STATUS_NOTE[request.status] ?? ""}
          {request.reviewNote && (
            <span className="mt-1 block text-xs text-neutral-500">
              توضیح بازبین: {request.reviewNote}
            </span>
          )}
        </p>
      )}

      <div
        role="tablist"
        aria-label="نمای بازبینی"
        className="flex w-fit rounded-full bg-neutral-100 p-1"
      >
        {[
          {
            id: "changes",
            label: `تغییرات (${num.format(request.changes.length)})`,
          },
          ...(request.document
            ? [{ id: "preview", label: "پیش‌نمایش نسخه‌ی جدید" }]
            : []),
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={view === t.id}
            onClick={() => setView(t.id)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-all ${
              view === t.id
                ? "bg-white text-neutral-900 shadow-sm"
                : "text-neutral-500 hover:text-neutral-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {view === "preview" ? (
        <ReviewPreview
          document={request.document}
          baseDocument={request.baseDocument}
          baseVersionNo={request.baseVersionNo}
          context={preview.context}
          messages={preview.messages}
        />
      ) : request.changes.length === 0 ? (
        <Card>
          <p className="py-6 text-center text-sm text-neutral-500">
            نسبت به نسخه‌ی منتشرشده تغییری وجود ندارد.
          </p>
        </Card>
      ) : (
        groups.map((group) => (
          <Card
            key={group.section}
            title={group.section}
            description={`${num.format(group.items.length)} تغییر`}
          >
            <ul className="flex flex-col gap-4">
              {group.items.map((c, i) => (
                <li
                  key={i}
                  className="border-t border-dashed border-neutral-200 pt-4 first:border-0 first:pt-0"
                >
                  <p className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-neutral-800">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${KIND[c.kind].cls}`}
                    >
                      {KIND[c.kind].label}
                    </span>
                    {c.label}
                  </p>
                  {(c.before || c.after) && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <Side
                        title={
                          request.baseVersionNo
                            ? `قبل (نسخه‌ی ${num.format(request.baseVersionNo)})`
                            : "قبل"
                        }
                        value={c.before}
                        tone="bg-red-50/70 text-red-900"
                      />
                      <Side
                        title="بعد"
                        value={c.after}
                        tone="bg-secondary-50 text-secondary-900"
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        ))
      )}

      {open && (
        <div className="sticky bottom-4 z-10 rounded-3xl border border-neutral-200 bg-white/95 p-4 shadow-[0_24px_60px_-18px_rgba(15,23,42,0.35)] backdrop-blur">
          {!decision ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-neutral-800">
                تصمیم شما درباره‌ی این درخواست؟
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => setDecision("approve")}>
                  <Check className="size-4" aria-hidden="true" />
                  تأیید
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={() => setDecision("changes")}
                >
                  <MessageSquareWarning className="size-4" aria-hidden="true" />
                  درخواست اصلاح
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  className="!text-red-700"
                  onClick={() => setDecision("reject")}
                >
                  <X className="size-4" aria-hidden="true" />
                  رد
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-bold text-neutral-900">{cfg.title}</p>
              <textarea
                autoFocus
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={1000}
                rows={3}
                aria-label={cfg.placeholder}
                placeholder={cfg.placeholder}
                className="rounded-xl border border-neutral-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
              {error && (
                <p role="alert" className="text-xs text-red-600">
                  {error}
                </p>
              )}
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  onClick={submit}
                  disabled={isPending || (cfg.need && !note.trim())}
                >
                  {isPending ? "در حال ثبت..." : cfg.confirm}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isPending}
                  onClick={() => {
                    setDecision(null);
                    setNote("");
                    setError(null);
                  }}
                >
                  انصراف
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
