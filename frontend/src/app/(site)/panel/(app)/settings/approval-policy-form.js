"use client";

import { useActionState } from "react";
import Button from "@/components/ui/button";
import { updateApprovalPolicy } from "./actions";

export default function ApprovalPolicyForm({ approval }) {
  const [state, formAction, isPending] = useActionState(updateApprovalPolicy, null);

  return (
    // key: بعد از ذخیره، فرم با مقدار تازه دوباره ساخته می‌شود
    <form key={String(approval.requireApproval)} action={formAction} className="flex flex-col gap-4">
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 p-4">
        <input
          type="checkbox"
          name="requireApproval"
          defaultChecked={approval.requireApproval}
          className="mt-1 size-4 accent-brand"
        />
        <span>
          <span className="block text-sm font-semibold text-neutral-800">تغییرات اساتید پس از تأیید مدیر منتشر شود</span>
          <span className="text-xs leading-6 text-neutral-500">
            اگر فعال باشد، «انتشار» استاد به «ارسال برای تأیید» تبدیل می‌شود و تا تأیید مدیر دانشکده، نسخه‌ی فعلی در سایت
            عمومی می‌ماند. اگر غیرفعال باشد، تغییرات بلافاصله منتشر می‌شوند.
          </span>
        </span>
      </label>

      <p className="text-[11px] text-neutral-500">
        این تنظیم فعلاً برای همه‌ی دانشکده‌ها یکسان است. تعیین قانون جداگانه برای هر دانشکده یا نوع محتوا بعداً اضافه می‌شود.
      </p>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "در حال ذخیره..." : "ذخیره"}
        </Button>
        {state && (
          <p role="status" className={`text-xs ${state.ok ? "text-secondary-700" : "text-red-600"}`}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}