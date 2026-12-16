"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { markRead } from "@/app/(site)/panel/notification-actions";

const num = new Intl.NumberFormat("fa-IR");
// منطقه‌ی زمانی ثابت: تا خروجی سرور و مرورگر یکی باشد (hydration)
const dateFmt = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" });

export default function NotificationBell({ items, unreadCount }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState(() => new Set()); // خوانده‌شده‌ها تا برسد پاسخ سرور
  const rootRef = useRef(null);

  // بستن با کلیک بیرون و Esc
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // به‌روزرسانی دوره‌ای: اعلان تازه بدون رفرش می‌رسد (فقط وقتی تب دیده می‌شود)
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 30000);
    return () => clearInterval(id);
  }, [router]);

  const isRead = (n) => Boolean(n.readAt) || readIds.has(n.id);
  const locallyRead = items.filter((n) => !n.readAt && readIds.has(n.id)).length;
  const count = Math.max(0, unreadCount - locallyRead);

  async function read(ids) {
    setReadIds((prev) => new Set([...prev, ...(ids ?? items.map((n) => n.id))]));
    await markRead(ids);
    router.refresh();
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={count > 0 ? `اعلان‌ها، ${num.format(count)} مورد خوانده‌نشده` : "اعلان‌ها"}
        className="relative grid size-10 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-600 shadow-sm transition-colors hover:bg-neutral-50"
      >
        <Bell className="size-[18px]" aria-hidden="true" />
        {count > 0 && (
          <span className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-5 text-white ring-2 ring-white">
            {count > 9 ? `${num.format(9)}+` : num.format(count)}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="اعلان‌ها"
          className="absolute end-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_24px_60px_-18px_rgba(15,23,42,0.35)]"
        >
          <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
            <p className="text-sm font-bold text-neutral-900">اعلان‌ها</p>
            {count > 0 && (
              <button
                type="button"
                onClick={() => read(null)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-primary-700 hover:underline"
              >
                <CheckCheck className="size-3.5" aria-hidden="true" />
                همه خوانده شد
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <p className="px-4 py-10 text-center text-xs text-neutral-400">اعلانی وجود ندارد.</p>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {items.map((n) => {
                const unread = !isRead(n);
                const body = (
                  <>
                    <span className="flex items-start gap-2.5">
                      <i
                        aria-hidden="true"
                        className={`mt-2 inline-block size-2 shrink-0 rounded-full ${unread ? "bg-primary-600" : "bg-transparent"}`}
                      />
                      <span className="min-w-0">
                        <span className={`block text-[13px] leading-6 ${unread ? "font-bold text-neutral-900" : "text-neutral-700"}`}>
                          {n.title}
                        </span>
                        {n.body && <span className="line-clamp-2 block text-xs leading-6 text-neutral-500">{n.body}</span>}
                        <span className="mt-1 block text-[11px] text-neutral-400">{dateFmt.format(new Date(n.createdAt))}</span>
                      </span>
                    </span>
                  </>
                );
                const cls = "block border-b border-neutral-100 px-4 py-3 transition-colors last:border-0 hover:bg-neutral-50";
                return (
                  <li key={n.id}>
                    {n.link ? (
                      <Link
                        href={n.link}
                        className={cls}
                        onClick={() => {
                          setOpen(false);
                          if (unread) read([n.id]);
                        }}
                      >
                        {body}
                      </Link>
                    ) : (
                      <button type="button" className={`${cls} w-full text-start`} onClick={() => unread && read([n.id])}>
                        {body}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}