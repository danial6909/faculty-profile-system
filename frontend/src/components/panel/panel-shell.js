"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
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
  ArrowUpLeft,
} from "lucide-react";
import MockRoleSwitcher from "./mock-role-switcher";
import { initialsOf } from "@/lib/format";
import NotificationBell from "./notification-bell";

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

function Avatar({ name, className = "size-9 text-xs" }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-secondary-300 to-secondary-600 font-extrabold text-primary-950 ${className}`}
      aria-hidden="true"
    >
      {initialsOf(name, "fa")}
    </span>
  );
}

export default function PanelShell({ me, items, notifications, showMockSwitcher, children }) {
  const [open, setOpen] = useState(false); // فقط برای منوی موبایل
  const pathname = usePathname();

  const isActive = (item) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const activeItem = items.find(isActive);

  // گروه‌بندی منو (ترتیب اولین ظاهر شدن حفظ می‌شود)
  const groups = [];
  for (const item of items) {
    let group = groups.find((g) => g.name === item.group);
    if (!group) groups.push((group = { name: item.group, items: [] }));
    group.items.push(item);
  }

  return (
    <div className="min-h-screen p-3 lg:flex lg:gap-4 lg:p-4">
      {/* پس‌زمینه‌ی تیره‌ی موبایل */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ساید‌بار: کارت زغالی شناور. دسکتاپ: چسبیده و هم‌قد صفحه (فقط منویش اسکرول می‌شود)؛ موبایل: کشویی از راست.
          برای عوض کردن رنگ: bg-zinc-900 را با bg-stone-900 (گرم‌تر) یا bg-neutral-900 (خنثی) عوض کن. */}
      <aside
        className={`relative flex w-72 max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-3xl border border-white/10 bg-primary-900 text-primary-100 shadow-2xl transition-transform duration-300 max-lg:fixed max-lg:inset-y-3 max-lg:start-3 max-lg:z-50 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:w-64 lg:shrink-0 lg:self-start lg:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.5)] ${
          open ? "" : "max-lg:translate-x-[115%]"
        }`}
      >
        {/* هاله‌ی فیروزه‌ای ملایم بالای کارت */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-secondary-500/20 to-transparent"
        />
        {/* حلقه‌های دکوری پایین */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -end-24 text-white opacity-[0.06]"
          width="340"
          height="340"
          viewBox="0 0 340 340"
          fill="none"
        >
          <circle cx="170" cy="170" r="160" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="170" cy="170" r="110" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 10" />
          <circle cx="170" cy="170" r="60" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        <div className="relative flex h-[72px] shrink-0 items-center justify-between px-5">
          <span className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-secondary-300 to-secondary-600 text-primary-950 shadow-lg shadow-secondary-500/25">
              <GraduationCap className="size-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-extrabold text-white">پنل مدیریت</span>
              <span className="block text-[11px] text-primary-300">سامانه‌ی هیئت علمی</span>
            </span>
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid size-8 place-items-center rounded-lg text-primary-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="بستن منو"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav aria-label="منوی پنل" className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-2">
          {groups.map((group) => (
            <div key={group.name} className="mb-5 last:mb-0">
              <p className="mb-2 flex items-center gap-2 px-3 text-[11px] font-semibold text-primary-300/70">
                {group.name}
                <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = ICONS[item.icon] ?? LayoutDashboard;
                  const active = isActive(item);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex items-center gap-3 rounded-2xl px-2.5 py-2 text-sm transition-colors ${
                          active ? "font-bold text-white" : "text-primary-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="panel-nav-bg"
                            className="absolute inset-0 rounded-2xl bg-white/10 ring-1 ring-white/15"
                            transition={{ type: "spring", stiffness: 420, damping: 36 }}
                          />
                        )}
                        <span
                          className={`relative grid size-8 shrink-0 place-items-center rounded-xl transition-colors ${
                            active
                              ? "bg-secondary-300 text-primary-950 shadow-sm shadow-secondary-400/30"
                              : "bg-white/5 text-primary-300 group-hover:bg-white/10 group-hover:text-white"
                          }`}
                        >
                          <Icon className="size-[17px]" aria-hidden="true" />
                        </span>
                        <span className="relative">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="relative shrink-0 p-3">
          <a
            href="/"
            className="mb-2 flex items-center justify-between rounded-xl px-3 py-2 text-primary-300 transition-colors hover:bg-white/5 hover:text-white"
          >
            مشاهده‌ی سایت عمومی
            <ArrowUpLeft className="size-3.5" aria-hidden="true" />
          </a>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
            <Avatar name={me.displayName} className="size-10 text-sm" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-white">{me.displayName}</p>
              <p className="truncate text-[11px] text-primary-300">{me.roles[0]?.name}</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="mt-3 flex min-w-0 flex-1 flex-col lg:mt-0">
        {/* هدر ساده: با صفحه اسکرول می‌شود و رویش چیزی نمی‌چسبد */}
        <header className="mb-5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid size-10 place-items-center rounded-xl border border-neutral-200 bg-white text-neutral-600 shadow-sm hover:bg-neutral-50 lg:hidden"
            aria-label="باز کردن منو"
          >
            <Menu className="size-5" />
          </button>

          <p className="flex items-center gap-2 text-xs text-neutral-500">
            پنل مدیریت
            <span aria-hidden="true" className="text-neutral-300">
              /
            </span>
            <span className="font-bold text-neutral-800">{activeItem?.label ?? "پنل"}</span>
          </p>

          <div className="ms-auto flex items-center gap-3">
                      <NotificationBell items={notifications.items} unreadCount={notifications.unreadCount} />
            {showMockSwitcher && <MockRoleSwitcher meId={me.id} />}
            <div className="hidden items-center gap-2.5 rounded-full border border-neutral-200 bg-white py-1 pe-4 ps-1 shadow-sm sm:flex">
              <Avatar name={me.displayName} className="size-8 text-[11px]" />
              <span className="max-w-36 truncate text-xs font-semibold text-neutral-700">{me.displayName}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 pb-4">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}