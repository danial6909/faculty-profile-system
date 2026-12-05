"use client";

import { useActionState } from "react";
import Button from "@/components/ui/button";
import { updateLanguagePolicy } from "./actions";

export default function LanguagePolicyForm({ policy }) {
  const [state, formAction, isPending] = useActionState(updateLanguagePolicy, null);
  const requireEn = policy.requiredForPublish.includes("en");

  return (
    // key: بعد از ذخیره، فرم با مقدار تازه دوباره ساخته می‌شود
    <form key={policy.requiredForPublish.join(",")} action={formAction} className="flex flex-col gap-4">
      <label className="flex items-start gap-3 rounded-xl bg-neutral-50 p-4">
        <input type="checkbox" defaultChecked disabled className="mt-1 size-4" />
        <span>
          <span className="block text-sm font-semibold text-neutral-800">فارسی (همیشه الزامی)</span>
          <span className="text-xs text-neutral-500">بدون فارسی کامل، پروفایل منتشر نمی‌شود.</span>
        </span>
      </label>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 p-4">
        <input type="checkbox" name="requireEn" defaultChecked={requireEn} className="mt-1 size-4 accent-brand" />
        <span>
          <span className="block text-sm font-semibold text-neutral-800">English برای انتشار الزامی باشد</span>
          <span className="text-xs leading-6 text-neutral-500">
            اگر فعال باشد، استاد تا وقتی همه‌ی بخش‌های قابل‌نمایش را به انگلیسی نوشته نمی‌تواند منتشر کند. اگر غیرفعال
            باشد، بخش‌های ترجمه‌نشده در صفحه‌ی انگلیسی نمایش داده نمی‌شوند.
          </span>
        </span>
      </label>

      <p className="text-[11px] text-neutral-500">
        تغییر این تنظیم پروفایل‌های منتشرشده را برنمی‌گرداند و فقط روی انتشارِ بعدی اثر می‌گذارد.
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