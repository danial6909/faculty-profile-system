"use client";

import { useState, useTransition } from "react";
import { cancelInvitation } from "@/app/(site)/panel/(app)/professors/actions";

const STATUS = {
  pending: ["در انتظار", "bg-primary-50 text-primary-800"],
  accepted: ["پذیرفته‌شده", "bg-secondary-50 text-secondary-800"],
  expired: ["منقضی", "bg-neutral-100 text-neutral-500"],
  revoked: ["لغوشده", "bg-neutral-100 text-neutral-500"],
};

// timeZone ثابت: خروجی سرور و مرورگر یکی باشد (جلوگیری از hydration mismatch)
const dateFmt = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeZone: "Asia/Tehran" });

export default function InvitationList({ items }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(null);

  function revoke(item) {
    if (!window.confirm(`دعوت «${item.fullName}» لغو شود؟ لینک آن دیگر کار نمی‌کند.`)) return;
    setError(null);
    startTransition(async () => {
      const res = await cancelInvitation(item.id);
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <div>
      {error && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{error}</p>}
      <ul className="flex flex-col gap-2">
        {items.map((i) => {
          const [label, cls] = STATUS[i.status];
          return (
            <li key={i.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-neutral-50 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-neutral-800">{i.fullName}</p>
                <p className="text-[11px] text-neutral-500">
                  <span dir="ltr">{i.email}</span> · {i.faculty} · {i.department}
                </p>
              </div>
              <span className="text-[11px] text-neutral-400">{dateFmt.format(new Date(i.createdAt))}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${cls}`}>{label}</span>
              {i.status === "pending" && (
                <button type="button" disabled={pending} onClick={() => revoke(i)} className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50">
                  لغو
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}