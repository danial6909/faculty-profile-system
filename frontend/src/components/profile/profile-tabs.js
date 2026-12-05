"use client";

import { useRef, useState } from "react";
import { ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import { useEdit } from "./editing/edit-context";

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
      className="w-32 rounded-full border border-brand bg-white px-3 py-1.5 text-xs outline-none sm:text-sm"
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

export default function ProfileTabs({ tabs }) {
  const edit = useEdit();
  const [activeId, setActiveId] = useState(tabs[0]?.id);
  const [renaming, setRenaming] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // اگر منوی فعال حذف شد، اولین منو فعال می‌شود
  const current = tabs.some((t) => t.id === activeId) ? activeId : tabs[0]?.id;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-1 rounded-full border border-neutral-200 bg-white p-1.5 shadow-card sm:inline-flex">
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
                onClick={() => {
                  setActiveId(tab.id);
                  setConfirmDelete(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  active ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                {tab.icon}
                {tab.label || <span className="text-amber-500">بدون عنوان</span>}
                {tab.count && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      active ? "bg-white/20 text-white" : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>

              {edit && active && (
                <span className="ms-1 flex items-center gap-0.5 text-neutral-500">
                  <IconButton title="تغییر نام منو" onClick={() => setRenaming(tab.id)}>
                    <Pencil className="size-3.5" />
                  </IconButton>
                  <IconButton title="انتقال منو به قبل" onClick={() => edit.moveMenu(tab.id, -1)}>
                    <ArrowRight className="size-3.5 ltr:rotate-180" />
                  </IconButton>
                  <IconButton title="انتقال منو به بعد" onClick={() => edit.moveMenu(tab.id, 1)}>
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
                    <IconButton title="حذف منو" className="text-red-600" onClick={() => setConfirmDelete(true)}>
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
            className="inline-flex items-center gap-1 rounded-full border border-dashed border-neutral-300 px-3 py-2 text-xs text-neutral-500 hover:border-brand hover:text-brand"
          >
            <Plus className="size-3.5" />
            منو جدید
          </button>
        )}
      </div>

      {/* هر تب همیشه در DOM رندر می‌شود (فقط مخفی/نمایان)، برای SEO و حفظ state */}
      {tabs.map((tab) => (
        <div key={tab.id} className={tab.id === current ? "" : "hidden"}>
          {tab.content}
        </div>
      ))}
    </div>
  );
}