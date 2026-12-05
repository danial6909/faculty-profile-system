"use client";

import { useRouter } from "next/navigation";

const OPTIONS = [
  { value: "professor", label: "استاد", userId: "u-prof" },
  { value: "dean", label: "مدیر دانشکده", userId: "u-dean" },
  { value: "admin", label: "مدیر کل", userId: "u-admin" },
];

// ابزار موقت توسعه: نقش کاربر Mock را با کوکی عوض می‌کند. با لاگین واقعی حذف می‌شود.
export default function MockRoleSwitcher({ meId }) {
  const router = useRouter();
  const current = OPTIONS.find((o) => o.userId === meId)?.value;

  function handleChange(e) {
    document.cookie = `mock-user=${e.target.value}; path=/; max-age=31536000`;
    router.refresh(); // سرور دوباره getMe() را اجرا می‌کند
  }

  return (
    <label className="flex items-center gap-1.5 rounded-lg border border-dashed border-amber-400 bg-amber-50 px-2 py-1 text-[11px] text-amber-800">
      نقش آزمایشی:
      <select value={current} onChange={handleChange} className="bg-transparent font-semibold focus:outline-none">
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}