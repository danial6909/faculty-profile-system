"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UserRound,
  Library,
  ClipboardCheck,
  Users,
  Building2,
  ShieldCheck,
  Settings,
  GraduationCap,
  Menu,
  X,
} from "lucide-react";
import MockRoleSwitcher from "./mock-role-switcher";

const ICONS = {
  dashboard: LayoutDashboard,
  profile: UserRound,
  publications: Library,
  review: ClipboardCheck,
  professors: Users,
  organization: Building2,
  users: ShieldCheck,
  settings: Settings,
};

export default function PanelShell({ me, items, showMockSwitcher, children }) {
  const [open, setOpen] = useState(false); // فقط برای منوی موبایل
  const pathname = usePathname();

  const isActive = (item) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <div className="flex min-h-screen">
      {/* پس‌زمینه‌ی تیره‌ی موبایل */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />
      )}

      {/* سایدبار: روی دسکتاپ ثابت در کنار صفحه؛ روی موبایل کشویی (پنل فارسی/RTL است، پس از راست بیرون می‌آید) */}
      <aside
        className={`fixed inset-y-0 start-0 z-40 flex w-64 flex-col border-e border-neutral-200 bg-white transition-transform lg:static ${
          open ? "" : "max-lg:translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-neutral-200 px-4">
          <span className="flex items-center gap-2 text-sm font-bold text-primary-900">
            <GraduationCap className="size-5 text-brand" />
            پنل مدیریت
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid size-8 place-items-center rounded-lg text-neutral-500 hover:bg-neutral-100 lg:hidden"
            aria-label="بستن منو"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav aria-label="منوی پنل" className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((item) => {
            const Icon = ICONS[item.icon] ?? LayoutDashboard;
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? "bg-primary-900 font-semibold text-white"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-neutral-200 p-3">
          <a href="/" className="block rounded-lg px-3 py-2 text-xs text-neutral-500 hover:bg-neutral-100">
            مشاهده‌ی سایت عمومی ↗
          </a>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-neutral-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid size-9 place-items-center rounded-lg text-neutral-600 hover:bg-neutral-100 lg:hidden"
            aria-label="باز کردن منو"
          >
            <Menu className="size-5" />
          </button>

          <div className="ms-auto flex items-center gap-3">
            {showMockSwitcher && <MockRoleSwitcher meId={me.id} />}
            <div className="text-end leading-tight">
              <p className="text-sm font-semibold text-neutral-900">{me.displayName}</p>
              <p className="text-[11px] text-neutral-500">{me.roles[0]?.name}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}