"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import { useEdit } from "./editing/edit-context";


// چشمک ملایم دور عنصر مقصد. مستقل از کلاس‌های CSS، پس با انیمیشن‌های دیگر تداخل نمی‌کند
function flash(el) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const off = { boxShadow: "0 0 0 0 rgba(13,148,136,0)", backgroundColor: "rgba(13,148,136,0)" };
  const on = { boxShadow: "0 0 0 4px rgba(13,148,136,.55)", backgroundColor: "rgba(13,148,136,.10)" };
  el.animate([off, { ...on, offset: 0.2 }, { ...on, offset: 0.65 }, off], { duration: 1800, easing: "ease-out" });
}

function findTarget(f) {
  return (
    (f.blockId && document.querySelector(`[data-block-id="${f.blockId}"]`)) ||
    (f.area === "contact" && document.getElementById("profile-contact")) ||
    (f.menuKey && document.querySelector(`[data-tab-panel="${f.menuKey}"]`)) ||
    document.querySelector("[data-profile-root]")
  );
}

function RenameInput({ initial, onCommit, onCancel }) {
  const done = useRef(false); // جلوگیری از اجرای دوباره (Enter/Escape و بعد blur)
  const finish = (fn) => {
    if (done.current) return;
    done.current = true;
    fn();
  };
  return (
    <input
      autoFocus
      defaultValue={initial}
      dir="auto"
      aria-label="عنوان منو"
      className="w-36 rounded-full border border-brand bg-white px-3 py-2 text-sm outline-none"
      onKeyDown={(e) => {
        const value = e.currentTarget.value.trim();
        if (e.key === "Enter") finish(() => onCommit(value));
        if (e.key === "Escape") finish(onCancel);
      }}
      onBlur={(e) => finish(() => onCommit(e.currentTarget.value.trim()))}
    />
  );
}

function IconButton({ title, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`grid size-6 place-items-center rounded-full hover:bg-neutral-100 ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * تب‌ها + محتوا + ستون کناری (aside).
 * نشانگر تب فعال با layoutId بین تب‌ها می‌لغزد (Framer Motion).
 */
export default function ProfileTabs({ tabs, aside }) {
  const edit = useEdit();
  const [activeId, setActiveId] = useState(tabs[0]?.id);
  const [renaming, setRenaming] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // اگر منوی فعال حذف شد، اولین منو فعال می‌شود
  const current = tabs.some((t) => t.id === activeId) ? activeId : tabs[0]?.id;

  // پرش از پنل انتشار/تکمیل/داشبورد: منوی مربوط را باز کن و به بلوک/بخش برو
  // پرش از پنل انتشار/تکمیل/داشبورد: منوی مربوط را باز کن و به بلوک/بخش برو
  useEffect(() => {
    const f = edit?.focus;
    if (!f) return;

    const tabTimer = setTimeout(() => {
      if (f.menuKey) setActiveId(f.menuKey);
    }, 0);

    // تا وقتی عنصر مقصد دیده نشده (تب هنوز باز نشده یا رندر کامل نیست) هر ۱۰۰ms دوباره امتحان کن
    let tries = 0;
    const poll = setInterval(() => {
      tries += 1;
      const el = findTarget(f);
      const visible = el && el.getClientRects().length > 0; // عنصر داخل تب مخفی، rect ندارد
      if (!visible && tries < 15) return;
      clearInterval(poll);
      if (!visible) return;
      el.scrollIntoView({ behavior: "smooth", block: f.blockId ? "center" : "start" });
      flash(el);
    }, 100);

    return () => {
      clearTimeout(tabTimer);
      clearInterval(poll);
    };
  }, [edit?.focus]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div className="sticky top-[var(--tabs-top,5rem)] z-20 flex justify-center">
        <nav aria-label="بخش‌های پروفایل" className="profile-tabbar">
          {tabs.map((tab) => {
            const active = tab.id === current;

            if (edit && renaming === tab.id) {
              return (
                <RenameInput
                  key={tab.id}
                  initial={tab.label}
                  onCommit={(value) => {
                    edit.setText({ menu: tab.id, path: ["title"] }, value);
                    setRenaming(null);
                  }}
                  onCancel={() => setRenaming(null)}
                />
              );
            }

            return (
              <div key={tab.id} className="flex items-center">
                <button
                  type="button"
                  aria-current={active ? "true" : undefined}
                  onClick={() => {
                    setActiveId(tab.id);
                    setConfirmDelete(false);
                  }}
                  className={`relative whitespace-nowrap rounded-full px-5 py-2.5 text-sm transition-colors ${
                    active
                      ? "font-extrabold text-[color:var(--fg)]"
                      : "font-medium text-neutral-600 hover:text-brand"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="profile-tab-pill"
                      className="absolute inset-0 rounded-full bg-brand shadow-[0_10px_22px_-10px_var(--b)]"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {tab.icon}
                    {tab.label || (
                      <span className="text-amber-500">بدون عنوان</span>
                    )}
                    {tab.count && (
                      <span
                        className={`rounded-full px-2 py-px text-[11px] font-bold ${
                          active ? "bg-white/20" : "bg-neutral-100 text-brand"
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </span>
                </button>

                {edit && active && (
                  <span className="ms-1 flex items-center gap-0.5 text-neutral-500">
                    <IconButton
                      title="تغییر نام منو"
                      onClick={() => setRenaming(tab.id)}
                    >
                      <Pencil className="size-3.5" />
                    </IconButton>
                    <IconButton
                      title="انتقال منو به قبل"
                      onClick={() => edit.moveMenu(tab.id, -1)}
                    >
                      <ArrowRight className="size-3.5 ltr:rotate-180" />
                    </IconButton>
                    <IconButton
                      title="انتقال منو به بعد"
                      onClick={() => edit.moveMenu(tab.id, 1)}
                    >
                      <ArrowRight className="size-3.5 rotate-180 ltr:rotate-0" />
                    </IconButton>
                    {confirmDelete ? (
                      <button
                        type="button"
                        dir="rtl"
                        autoFocus
                        className="rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                        onClick={() => {
                          edit.deleteMenu(tab.id);
                          setConfirmDelete(false);
                        }}
                        onBlur={() => setConfirmDelete(false)}
                      >
                        حذف منو و محتوایش؟
                      </button>
                    ) : (
                      <IconButton
                        title="حذف منو"
                        className="text-red-600"
                        onClick={() => setConfirmDelete(true)}
                      >
                        <Trash2 className="size-3.5" />
                      </IconButton>
                    )}
                  </span>
                )}
              </div>
            );
          })}

          {edit && (
            <button
              type="button"
              dir="rtl"
              onClick={() => {
                const key = edit.addMenu();
                setActiveId(key);
                setRenaming(key); // بلافاصله اسم منوی جدید را بنویس
                setConfirmDelete(false);
              }}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-neutral-300 px-3.5 py-2 text-xs text-neutral-500 hover:border-brand hover:text-brand"
            >
              <Plus className="size-3.5" />
              منو جدید
            </button>
          )}
        </nav>
      </div>

      <div className="mt-8 grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_370px]">
        {/* هر تب همیشه در DOM است (فقط مخفی/نمایان)، برای SEO و حفظ state */}
        <div className="min-w-0">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              data-tab-panel={tab.id}
              className={tab.id === current ? "tab-panel-in" : "hidden"}
            >
              {tab.content}
            </div>
          ))}
        </div>
        {aside}
      </div>
    </div>
  );
}
