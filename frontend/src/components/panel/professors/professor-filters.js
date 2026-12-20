"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const fieldCls =
  "rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-100";

export default function ProfessorFilters({ faculties }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();

  // مقدار فیلدها محلی است تا تایپ هیچ‌وقت منتظر سرور نماند
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [faculty, setFaculty] = useState(sp.get("faculty") ?? "");
  const [status, setStatus] = useState(sp.get("status") ?? "");

  // آدرس را با تغییرهای جدید می‌سازد و صفحه را به ۱ برمی‌گرداند
  function push(changes) {
    const params = new URLSearchParams(sp.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    const qs = params.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  // جستجو: ۲۵۰ms بعد از آخرین حرف. اگر مقدار با آدرس برابر است، کاری نمی‌کند (جلوگیری از حلقه)
  useEffect(() => {
    const value = q.trim();
    if (value === (sp.get("q") ?? "")) return;
    const id = setTimeout(() => push({ q: value }), 250);
    return () => clearTimeout(id);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasFilters = q || faculty || status;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="min-w-48 flex-1 text-xs font-semibold text-neutral-700">
        جستجو
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="نام، دانشکده یا گروه"
          className={`${fieldCls} mt-1.5 w-full`}
        />
      </label>

      <label className="text-xs font-semibold text-neutral-700">
        دانشکده
        <select
          value={faculty}
          onChange={(e) => {
            setFaculty(e.target.value);
            push({ faculty: e.target.value });
          }}
          className={`${fieldCls} mt-1.5 block`}
        >
          <option value="">همه</option>
          {faculties.map((f) => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
      </label>

      <label className="text-xs font-semibold text-neutral-700">
        وضعیت
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            push({ status: e.target.value });
          }}
          className={`${fieldCls} mt-1.5 block`}
        >
          <option value="">همه</option>
          <option value="active">فعال</option>
          <option value="inactive">غیرفعال</option>
        </select>
      </label>

      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            setQ("");
            setFaculty("");
            setStatus("");
            push({ q: "", faculty: "", status: "" });
          }}
          className="px-2 py-2.5 text-xs text-neutral-500 hover:underline"
        >
          پاک کردن فیلترها
        </button>
      )}

      <span role="status" className="pb-3 text-[11px] text-neutral-400">
        {pending ? "در حال به‌روزرسانی..." : ""}
      </span>
    </div>
  );
}