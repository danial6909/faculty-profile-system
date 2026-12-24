"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { NextIntlClientProvider } from "next-intl";
import { Clock3, History, MessageSquareWarning, Palette, Rocket, Save, Sparkles, XCircle } from "lucide-react";
import ProfileRenderer from "@/components/profile/profile-renderer";
import { EditProvider } from "@/components/profile/editing/edit-context";
import { resolveProfile } from "@/lib/profile/resolve";
import { computeCompletion } from "@/lib/profile/completion";
import { AREAS, changedAreas } from "@/lib/profile/areas";
import * as ops from "@/lib/profile/doc-ops";
import { restoreProfileVersion, saveProfileDraft, submitProfile } from "@/app/(site)/panel/(app)/profile/actions";
import PublishDrawer from "./publish-drawer";

// پالت محدود (در بک‌اند واقعی از GET /panel/theme/options می‌آید)
const PALETTE = ["#0F2B48", "#0D9488", "#D97706", "#7A3B3B", "#5A4A8A"];

// کلید دوحالته‌ی داک (روی زمینه‌ی تیره)
function Seg({ label, value, onChange, options }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-white/10 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
            value === o.value ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-300 hover:text-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const Divider = () => <span aria-hidden="true" className="hidden h-6 w-px bg-white/15 sm:block" />;

const dockBtn =
  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";

const REQUEST_STYLE = {
  pending_approval: { icon: Clock3, cls: "border-primary-200 bg-primary-50 text-primary-900", title: "در انتظار تأیید مدیر" },
  changes_requested: { icon: MessageSquareWarning, cls: "border-amber-300 bg-amber-50 text-amber-900", title: "مدیر درخواست اصلاح داده است" },
  rejected: { icon: XCircle, cls: "border-red-300 bg-red-50 text-red-900", title: "درخواست رد شده است" },
};

function RequestBanner({ request }) {
  const style = REQUEST_STYLE[request.status];
  if (!style) return null;
  const Icon = style.icon;
  return (
    <div role="status" className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${style.cls}`}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-bold">
          {style.title} (نسخه‌ی {request.versionNo})
        </p>
        {request.reviewNote && <p className="mt-1 text-xs leading-6">توضیح مدیر: {request.reviewNote}</p>}
        {request.status === "pending_approval" && (
          <p className="mt-1 text-xs leading-6">تا تأیید، نسخه‌ی فعلی در سایت عمومی باقی می‌ماند. می‌توانی پیش‌نویس را ادامه بدهی.</p>
        )}
        {request.status !== "pending_approval" && (
          <p className="mt-1 text-xs leading-6">پیش‌نویس را اصلاح کن و دوباره ارسال کن.</p>
        )}
      </div>
    </div>
  );
}

export default function ProfileEditor({
  initial,
  context,
  messages,
  policy,
  approval,
  initialVersions,
  initialFocus,
  allowed,
}) {
  const [doc, setDoc] = useState(initial.document);
  const [saved, setSaved] = useState({ doc: initial.document, revision: initial.revision });
  const [published, setPublished] = useState({ no: initial.publishedNo, unpublished: initial.hasUnpublishedChanges });
  const [versions, setVersions] = useState(initialVersions);
  const [request, setRequest] = useState(initial.request);
  const [locale, setLocale] = useState(initialFocus?.locale ?? "fa");
  const [mode, setMode] = useState("edit"); // edit | preview
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawer, setDrawer] = useState(null); // null | "publish" | "completion" | "history"
  const [focus, setFocus] = useState(initialFocus ? { ...initialFocus, nonce: 1 } : null);
  const [feedback, setFeedback] = useState(null);
  const [isPending, startTransition] = useTransition();

  const dirty = doc !== saved.doc;
  const editing = mode === "edit";

  // بخش‌هایی که برای این استاد بسته شده‌اند (برای نمایش پیام بالای صفحه)
  const lockedLabels = Object.entries(AREAS)
    .filter(([id]) => !allowed[id])
    .map(([, area]) => area.label);

  useEffect(() => {
    if (!dirty) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // پیام‌ها بعد از چند ثانیه خودشان می‌روند
  useEffect(() => {
    if (!feedback) return;
    const id = setTimeout(() => setFeedback(null), 4500);
    return () => clearTimeout(id);
  }, [feedback]);

  // تنها مسیر تغییر سند در حین ویرایش. اگر تغییر به بخشی بخورد که اجازه‌اش نیست،
  // اعمال نمی‌شود و پیام می‌آید. (اعمال واقعی در سرور است؛ این فقط جلوی گیج‌شدن کاربر را می‌گیرد)
  const edit = useCallback(
    (updater) =>
      setDoc((current) => {
        const next = updater(current);
        const blocked = changedAreas(current, next).filter((id) => !allowed[id]);
        if (blocked.length === 0) return next;
        const names = blocked.map((id) => AREAS[id].label).join("، ");
        queueMicrotask(() => setFeedback({ ok: false, text: `ویرایش «${names}» برای شما غیرفعال شده است.` }));
        return current;
      }),
    [allowed],
  );

  // حالت ویرایش: چیزی حذف نمی‌شود. حالت پیش‌نمایش: دقیقاً چیزی که بازدیدکننده می‌بیند.
  const { profile, notes } = useMemo(
    () => resolveProfile(doc, locale, context, { edit: editing }),
    [doc, locale, context, editing],
  );

  const completion = useMemo(() => computeCompletion(doc, context), [doc, context]);

  // پرش از فهرست خطاها/پیشنهادها به همان نقطه‌ی صفحه
  function goTo(targetLocale, target) {
    if (targetLocale) setLocale(targetLocale);
    setMode("edit");
    setDrawer(null);
    setFocus({ ...target, nonce: Date.now() });
  }

  // API ویرایش که به همه‌ی کامپوننت‌های داخل صفحه می‌رسد (EditProvider)
  const editApi = useMemo(
    () => ({
      locale,
      focus,
      setText: (target, text) => edit((d) => ops.setLocalizedValue(d, target, locale, text)),
      addMenu: () => {
        const key = ops.newMenuKey();
        edit((d) => ops.addMenu(d, key));
        return key;
      },
      deleteMenu: (key) => edit((d) => ops.deleteMenu(d, key)),
      moveMenu: (key, delta) => edit((d) => ops.moveMenu(d, key, delta)),
      addBlock: (scope, type) => edit((d) => ops.addBlock(d, scope, type, ops.newBlockId())),
      deleteBlock: (id) => edit((d) => ops.deleteBlock(d, id)),
      moveBlock: (id, delta) => edit((d) => ops.moveBlock(d, id, delta)),
      setValue: (target, value) => edit((d) => ops.setValue(d, target, value)),
      addItem: (blockId) => edit((d) => ops.addListItem(d, blockId)),
      deleteItem: (blockId, index) => edit((d) => ops.deleteListItem(d, blockId, index)),
      moveItem: (blockId, index, delta) => edit((d) => ops.moveListItem(d, blockId, index, delta)),
      addInterest: (text) => edit((d) => ops.addInterest(d, locale, text)),
      removeInterest: (index) => edit((d) => ops.removeInterest(d, locale, index)),
      setAvatar: ({ mediaId, url }) => edit((d) => ops.setAvatar(d, mediaId, url)),
      removeAvatar: () => edit((d) => ops.removeAvatar(d)),
    }),
    [locale, focus, edit],
  );

  function handleSave() {
    setFeedback(null);
    startTransition(async () => {
      const result = await saveProfileDraft(doc, saved.revision);
      if (result.ok) {
        setSaved({ doc, revision: result.revision });
        setPublished((p) => ({ ...p, unpublished: result.hasUnpublishedChanges }));
        setFeedback({ ok: true, text: "پیش‌نویس ذخیره شد." });
      } else {
        setFeedback({ ok: false, text: result.message });
      }
    });
  }

  function handleSubmit(note) {
    setFeedback(null);
    startTransition(async () => {
      const result = await submitProfile(doc, saved.revision, note);
      if (result.revision) setSaved({ doc, revision: result.revision }); // ذخیره‌ی خودکار انجام شده است
      if (result.ok) {
        setVersions(result.versions);
        setDrawer(null);
        if (result.status === "pending_approval") {
          setRequest({ versionNo: result.versionNo, status: "pending_approval", note: null, reviewNote: null });
          setFeedback({ ok: true, text: `نسخه‌ی ${result.versionNo} برای تأیید ارسال شد.` });
        } else {
          setPublished({ no: result.versionNo, unpublished: false });
          setRequest(null);
          setFeedback({ ok: true, text: `نسخه‌ی ${result.versionNo} منتشر شد.` });
        }
      } else {
        setFeedback({ ok: false, text: result.message });
      }
    });
  }

  function handleRestore(versionId) {
    setFeedback(null);
    startTransition(async () => {
      const result = await restoreProfileVersion(versionId);
      if (result.ok) {
        setDoc(result.document);
        setSaved({ doc: result.document, revision: result.revision });
        setPublished((p) => ({ ...p, unpublished: result.hasUnpublishedChanges }));
        setDrawer(null);
        setFeedback({ ok: true, text: "نسخه به پیش‌نویس بازگردانده شد." });
      } else {
        setFeedback({ ok: false, text: result.message });
      }
    });
  }

  const dir = locale === "fa" ? "rtl" : "ltr";
  const statusText =
    published.no == null
      ? "هنوز منتشر نشده"
      : `منتشرشده · نسخه‌ی ${published.no}${dirty || published.unpublished ? " · تغییرات منتشرنشده" : ""}`;

  return (
    <div className="flex flex-col gap-4 pb-28">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900">ویرایش پروفایل</h1>
          <p className="mt-1.5 flex items-center gap-2 text-xs">
            <span className={published.no == null ? "text-neutral-500" : "text-secondary-700"}>{statusText}</span>
            {dirty && !isPending && <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700">ذخیره‌نشده</span>}
          </p>
        </div>
        {editing && (
          <p className="max-w-md text-[11px] leading-6 text-neutral-500">
            روی هر متن کلیک کن و تایپ کن. کادر نارنجی یعنی در این زبان چیزی نوشته نشده. ماوس را روی بلوک ببر تا ابزارش بیاید.
          </p>
        )}
      </div>

      {request && <RequestBanner request={request} />}

      {lockedLabels.length > 0 && (
        <p className="rounded-xl bg-neutral-100 px-4 py-3 text-xs leading-6 text-neutral-600">
          ویرایش این بخش‌ها برای شما غیرفعال است: <b>{lockedLabels.join("، ")}</b>
        </p>
      )}

      {!editing && notes.length > 0 && (
        <details open className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <summary className="cursor-pointer font-semibold">
            {notes.length} مورد در این زبان نمایش داده نمی‌شود (ترجمه ندارد)
          </summary>
          <ul className="mt-2 list-disc space-y-1 ps-5">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </details>
      )}

      {/* خود صفحه‌ی پروفایل؛ در حالت ویرایش همه‌چیزش قابل‌کلیک است.
          هدر پنل دیگر نمی‌چسبد، پس تب‌ها فقط کمی از بالای صفحه فاصله می‌گیرند. */}
      <div
        dir={dir}
        lang={locale}
        data-profile-root=""
        data-editing={editing ? "" : undefined}
        style={{ "--tabs-top": "1rem" }}
        className="overflow-clip rounded-3xl border border-neutral-200 bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_50px_-30px_rgba(15,23,42,0.25)]"
        onClickCapture={(e) => {
          if (e.target.closest("a")) e.preventDefault(); // از پنل بیرون نرو
        }}
      >
        <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Asia/Tehran">
          {editing ? (
            <EditProvider value={editApi}>
              <ProfileRenderer profile={profile} />
            </EditProvider>
          ) : (
            <ProfileRenderer profile={profile} />
          )}
        </NextIntlClientProvider>
      </div>

      {/* پیام‌ها: بالای داک */}
      {feedback && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-3 lg:ps-[18rem] lg:pe-4">
          <p
            role="status"
            className={`pointer-events-auto rounded-full px-5 py-2.5 text-sm font-medium shadow-xl ${
              feedback.ok ? "bg-secondary-700 text-white" : "bg-red-600 text-white"
            }`}
          >
            {feedback.text}
          </p>
        </div>
      )}

      {/* داک شناور ویرایشگر: تیره تا هرگز با کارت‌های سفید زیرش قاطی نشود.
          lg:ps-[18rem] = عرض ساید‌بار + فاصله‌ها، تا داک وسط ناحیه‌ی محتوا باشد. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3 lg:ps-[18rem] lg:pe-4">
        <div className="rise pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-2 rounded-3xl border border-white/10 bg-zinc-900/90 p-2 text-white shadow-[0_24px_60px_-12px_rgba(0,0,0,0.55)] backdrop-blur-xl">
          <Seg
            label="زبان محتوا"
            value={locale}
            onChange={setLocale}
            options={[
              { value: "fa", label: "فارسی" },
              { value: "en", label: "English" },
            ]}
          />
          <Seg
            label="نمایش"
            value={mode}
            onChange={setMode}
            options={[
              { value: "edit", label: "ویرایش" },
              { value: "preview", label: "پیش‌نمایش" },
            ]}
          />

          <div className="relative">
            <button
              type="button"
              onClick={() => setPaletteOpen((o) => !o)}
              className={`${dockBtn} text-zinc-200 hover:bg-white/10`}
              aria-expanded={paletteOpen}
              aria-label="رنگ صفحه"
            >
              <Palette className="size-4" aria-hidden="true" />
              <span className="size-3.5 rounded-full ring-1 ring-white/40" style={{ backgroundColor: doc.theme.primaryColor }} />
            </button>
            {paletteOpen && (
              <div className="absolute bottom-full start-0 mb-3 flex gap-2 rounded-2xl border border-neutral-200 bg-white p-3 shadow-xl">
                {PALETTE.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    aria-pressed={doc.theme.primaryColor === color}
                    onClick={() => {
                      edit((d) => ({ ...d, theme: { ...d.theme, primaryColor: color } }));
                      setPaletteOpen(false);
                    }}
                    className={`size-8 rounded-full ring-offset-2 ${
                      doc.theme.primaryColor === color ? "ring-2 ring-neutral-900" : "hover:ring-2 hover:ring-neutral-300"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            )}
          </div>

          <Divider />

          <button type="button" onClick={() => setDrawer("completion")} className={`${dockBtn} text-zinc-200 hover:bg-white/10`}>
            <Sparkles className="size-4 text-secondary-300" aria-hidden="true" />
            تکمیل {completion.percent}٪
          </button>
          <button type="button" onClick={() => setDrawer("history")} className={`${dockBtn} text-zinc-300 hover:bg-white/10`}>
            <History className="size-4" aria-hidden="true" />
            تاریخچه
          </button>

          <Divider />

          <button
            type="button"
            onClick={handleSave}
            disabled={!dirty || isPending}
            className={`${dockBtn} relative border border-white/20 text-white hover:bg-white/10`}
          >
            <Save className="size-4" aria-hidden="true" />
            {isPending ? "..." : "ذخیره"}
            {dirty && !isPending && (
              <span className="absolute -end-0.5 -top-0.5 size-2.5 rounded-full bg-amber-400 ring-2 ring-zinc-900" aria-label="تغییرات ذخیره‌نشده" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setDrawer("publish")}
            disabled={isPending}
            className={`${dockBtn} bg-secondary-300 font-bold text-zinc-950 shadow-md hover:bg-secondary-200`}
          >
            <Rocket className="size-4" aria-hidden="true" />
            {approval.requireApproval ? "ارسال برای تأیید" : "انتشار…"}
          </button>
        </div>
      </div>

      <PublishDrawer
        open={drawer !== null}
        onClose={() => setDrawer(null)}
        initialTab={drawer ?? "publish"}
        doc={doc}
        context={context}
        policy={policy}
        publishedNo={published.no}
        dirty={dirty}
        versions={versions}
        pending={isPending}
        onSubmit={handleSubmit}
        onRestore={handleRestore}
        onGoTo={goTo}
        needsApproval={approval.requireApproval}
      />
    </div>
  );
}