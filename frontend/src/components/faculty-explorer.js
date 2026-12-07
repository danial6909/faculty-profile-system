"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { AnimatePresence, animate, motion, useInView } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  X,
  Building2,
  FlaskConical,
  BookOpen,
  Users,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Check,
  ArrowUpDown,
} from "lucide-react";
import ProfessorCard from "./professor-card";
import Typewriter from "./typewriter";

// مسیر عکس دانشگاه داخل پوشه public (مثلاً public/images/university.jpg)
const HERO_IMAGE = "/images/img2.jpg";

// const PAGE_SIZE = 6;

const EASE_OUT = [0.22, 1, 0.36, 1];

/* ==========================================================================
   AnimatedNumber: شمارنده از ۰ تا عدد نهایی، آخرش آروم کند می‌شه
   ========================================================================== */

const normalizeDigits = (str) =>
  String(str)
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

function parseStat(raw) {
  const original = String(raw ?? "");
  const persian = /[۰-۹٠-٩]/.test(original);
  const normalized = normalizeDigits(original);
  const match = normalized.match(/\d[\d,٬،]*/);
  if (!match)
    return {
      prefix: "",
      number: 0,
      suffix: original,
      persian,
      hasNumber: false,
    };
  const number = parseInt(match[0].replace(/\D/g, ""), 10) || 0;
  const idx = match.index ?? 0;
  return {
    prefix: normalized.slice(0, idx),
    number,
    suffix: normalized.slice(idx + match[0].length),
    persian,
    hasNumber: true,
  };
}

function AnimatedNumber({ value, start }) {
  const parsed = useMemo(() => parseStat(value), [value]);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!start || !parsed.hasNumber) return;
    const controls = animate(0, parsed.number, {
      duration: 2.2,
      ease: EASE_OUT,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [start, parsed.number, parsed.hasNumber]);

  if (!parsed.hasNumber) return <>{value}</>;

  const formatted = new Intl.NumberFormat(
    parsed.persian ? "fa-IR" : "en-US",
  ).format(display);

  return (
    <span className="tabular-nums">
      {parsed.prefix}
      {formatted}
      {parsed.suffix}
    </span>
  );
}

/* ==========================================================================
   StatsBar
   ========================================================================== */

const STAT_ICONS = {
  building: Building2,
  flask: FlaskConical,
  book: BookOpen,
  users: Users,
};

const statsContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const statsItem = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

function StatsBar({ stats }) {
  const t = useTranslations("HomeStats");
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  return (
    <div ref={ref} className="container-page -mt-10 relative z-10">
      <motion.dl
        variants={statsContainer}
        initial="hidden"
        animate={inView ? "show" : "hidden"}
        className="grid grid-cols-2 gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-card-hover sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-x-reverse sm:divide-neutral-100 sm:p-6"
      >
        {stats.map((stat) => {
          const Icon = STAT_ICONS[stat.icon] ?? Users;
          return (
            <motion.div
              key={stat.key}
              variants={statsItem}
              className="flex items-center gap-3 px-2 sm:px-6"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-800">
                <Icon className="size-5" />
              </span>
              <div>
                <dd className="text-xl font-bold text-neutral-900">
                  <AnimatedNumber value={stat.formattedValue} start={inView} />
                </dd>
                <dt className="text-[11px] text-neutral-500">{t(stat.key)}</dt>
              </div>
            </motion.div>
          );
        })}
      </motion.dl>
    </div>
  );
}

/* ==========================================================================
   CustomSelect: جایگزین <select> بومی
   ========================================================================== */

function CustomSelect({ value, onChange, options, icon: Icon, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  const openMenu = () => {
    setActive(
      Math.max(
        0,
        options.findIndex((o) => o.value === value),
      ),
    );
    setOpen(true);
  };

  const choose = (val) => {
    onChange(val);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return openMenu();
      const dir = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + dir + options.length) % options.length);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) return openMenu();
      if (active >= 0) choose(options[active].value);
    }
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={`group flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
          open
            ? "border-primary-700 bg-white text-primary-900 ring-4 ring-primary-100"
            : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300 hover:bg-white"
        }`}
      >
        {Icon && (
          <Icon
            className={`size-3.5 transition-colors ${
              open
                ? "text-primary-700"
                : "text-neutral-400 group-hover:text-primary-600"
            }`}
          />
        )}
        <span className="max-w-[10rem] truncate">{selected?.label}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
        >
          <ChevronDown className="size-3.5 text-neutral-400" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            style={{ transformOrigin: "top" }}
            className="absolute start-0 top-full z-30 mt-2 max-h-64 w-max min-w-full overflow-y-auto rounded-2xl border border-neutral-200 bg-white/95 p-1.5 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.25)] backdrop-blur"
          >
            {options.map((opt, i) => {
              const isSelected = opt.value === value;
              const isActive = i === active;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(opt.value)}
                  className={`flex cursor-pointer items-center justify-between gap-6 rounded-xl px-3 py-2 text-xs transition-colors ${
                    isActive
                      ? "bg-primary-50 text-primary-900"
                      : "text-neutral-600"
                  } ${isSelected ? "font-semibold text-primary-800" : ""}`}
                >
                  <span className="whitespace-nowrap">{opt.label}</span>
                  {isSelected && (
                    <Check className="size-3.5 shrink-0 text-primary-700" />
                  )}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================================================
   Pagination
   ========================================================================== */

// الگوی 1 … 4 5 6 … 10
function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);
  if (left > 2) items.push("dots-left");
  for (let n = left; n <= right; n++) items.push(n);
  if (right < total - 1) items.push("dots-right");
  items.push(total);
  return items;
}

function Pagination({ current, total, onChange, prevLabel, nextLabel }) {
  const items = getPageItems(current, total);

  const arrowBtn =
    "flex h-9 items-center gap-1 rounded-full px-3 text-xs font-medium text-neutral-600 transition-colors hover:bg-primary-50 hover:text-primary-900 disabled:pointer-events-none disabled:opacity-30";

  return (
    <motion.nav
      aria-label="pagination"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className="mt-10 flex justify-center"
    >
      <div className="flex items-center gap-1 rounded-full border border-neutral-200 bg-white/80 p-1.5 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.2)] backdrop-blur">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          disabled={current === 1}
          onClick={() => onChange(current - 1)}
          className={arrowBtn}
        >
          <ChevronRight className="size-4 ltr:rotate-180" />
          <span className="hidden sm:inline">{prevLabel}</span>
        </motion.button>

        <div className="mx-1 flex items-center gap-1">
          {items.map((n) =>
            typeof n === "string" ? (
              <span
                key={n}
                className="grid size-9 place-items-center text-xs text-neutral-400"
              >
                …
              </span>
            ) : (
              <motion.button
                key={n}
                type="button"
                whileHover={{ scale: n === current ? 1 : 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => onChange(n)}
                aria-current={n === current ? "page" : undefined}
                className={`relative grid size-9 place-items-center rounded-full text-xs font-semibold transition-colors ${
                  n === current
                    ? "text-white"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                {n === current && (
                  <motion.span
                    layoutId="pagination-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-primary-900 shadow-[0_6px_16px_-4px_rgba(15,23,42,0.5)]"
                  />
                )}
                <span className="relative z-10 tabular-nums">{n}</span>
              </motion.button>
            ),
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          disabled={current === total}
          onClick={() => onChange(current + 1)}
          className={arrowBtn}
        >
          <span className="hidden sm:inline">{nextLabel}</span>
          <ChevronLeft className="size-4 ltr:rotate-180" />
        </motion.button>
      </div>
    </motion.nav>
  );
}

/* ==========================================================================
   FacultyExplorer
   ========================================================================== */
export default function FacultyExplorer({ result, faculties, researchFields, stats, filters }) {
  const t = useTranslations("Hero");
  const tFilters = useTranslations("Filters");
  const router = useRouter();
  const pathname = usePathname();

  // متن کادر جست‌وجو محلی است تا تایپ روان بماند؛ بعد از مکث به آدرس می‌رود
  const [query, setQuery] = useState(filters.q);
  const listTopRef = useRef(null);

  // تنها نقطه‌ای که آدرس را عوض می‌کند: فیلترهای فعلی + تغییرات جدید → ?q=...&sort=...
  function updateUrl(changes) {
    const next = { ...filters, ...changes };
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.facultyId) params.set("faculty", next.facultyId);
    if (next.sort && next.sort !== "citations") params.set("sort", next.sort);
    if (next.page > 1) params.set("page", String(next.page));
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // debounce: ۴۰۰ میلی‌ثانیه بعد از آخرین کلید
  useEffect(() => {
    if (query === filters.q) return;
    const id = setTimeout(() => updateUrl({ q: query.trim(), page: 1 }), 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const sortOptions = [
    { value: "citations", label: tFilters("sortBy", { label: tFilters("sortCitations") }) },
    { value: "articles", label: tFilters("sortBy", { label: tFilters("sortArticles") }) },
    { value: "name", label: tFilters("sortBy", { label: tFilters("sortAz") }) },
  ];

  const facultyOptions = [
    { value: "all", label: tFilters("allFaculties") },
    ...faculties.map((f) => ({ value: f.id, label: f.name })),
  ];

  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  const goToPage = (n) => {
    updateUrl({ page: n });
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const clearQuery = () => {
    setQuery("");
    updateUrl({ q: "", page: 1 });
  };

  return (
    <>
      {/* ---- هیرو: عنوان + جست‌وجو + تگ‌های داغ (پس‌زمینه تیره برند) ---- */}
      <section className="relative isolate overflow-hidden bg-primary-900 pb-24 pt-14 sm:pt-20">
        <div aria-hidden="true" className="absolute inset-0 -z-30 flex items-stretch justify-center overflow-hidden">
          {[false, true, false, true, false].map((flipped, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={HERO_IMAGE}
              alt=""
              className={`h-full w-auto max-w-none shrink-0 object-cover ${flipped ? "-scale-x-100" : ""}`}
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-primary-900/45 mix-blend-multiply"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-gradient-to-b from-primary-900/50 via-primary-900/15 to-primary-900"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="container-page relative text-center">
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-secondary-300">
            {t("eyebrow")}
          </span>

          <h1 className="mx-auto mt-5 max-w-3xl text-2xl font-extrabold leading-relaxed text-white sm:text-4xl">
            <Typewriter text={t("title")} />
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-primary-100 sm:text-base">
            {t("subtitle")}
          </p>

          <div className="mx-auto mt-8 max-w-2xl">
            <label htmlFor="faculty-search" className="sr-only">
              {t("searchPlaceholder")}
            </label>

            <div className="search-glow group rounded-full bg-gradient-to-r from-secondary-300 via-white/70 to-secondary-300 p-[2px] shadow-[0_10px_40px_-10px_rgba(255,255,255,0.35)] transition-shadow duration-300 focus-within:shadow-[0_10px_50px_-5px_rgba(255,255,255,0.55)]">
              <div className="flex items-center gap-2 rounded-full bg-white py-1.5 ps-2 pe-1.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-700 transition-colors group-focus-within:bg-primary-900 group-focus-within:text-white">
                  <Search className="size-4" />
                </span>

                <input
                  id="faculty-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm text-neutral-800 placeholder:text-neutral-400 !outline-none !shadow-none !ring-0 focus:!outline-none focus:!ring-0 focus-visible:!outline-none focus-visible:!ring-0 [&::-webkit-search-cancel-button]:hidden"
                />

                {query && (
                  <button
                    type="button"
                    onClick={clearQuery}
                    aria-label="پاک کردن"
                    className="grid size-8 shrink-0 place-items-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-neutral-300">{t("popularFields")}</span>
              {researchFields.map((field) => {
                const active = filters.q === field;
                return (
                  <button
                    key={field}
                    type="button"
                    onClick={() => {
                      const next = active ? "" : field;
                      setQuery(next);
                      updateUrl({ q: next, page: 1 });
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      active ? "bg-white text-primary-900" : "bg-white/10 text-primary-100 hover:bg-white/20"
                    }`}
                  >
                    {field}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <StatsBar stats={stats} />

      {/* ---- نوار فیلتر، گرید کارت‌ها و صفحه‌بندی ---- */}
      <section className="container-page mt-10 pb-16">
        <div ref={listTopRef} className="scroll-mt-6" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="relative z-20 flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
              <SlidersHorizontal className="size-3.5" />
              {tFilters("label")}
            </div>

            <CustomSelect
              ariaLabel={tFilters("allFaculties")}
              icon={Building2}
              value={filters.facultyId ?? "all"}
              onChange={(v) => updateUrl({ facultyId: v === "all" ? undefined : v, page: 1 })}
              options={facultyOptions}
            />

            <CustomSelect
              ariaLabel="sort"
              icon={ArrowUpDown}
              value={filters.sort}
              onChange={(v) => updateUrl({ sort: v, page: 1 })}
              options={sortOptions}
            />
          </div>

          <p className="flex items-center gap-1.5 text-xs text-neutral-400">
            <LayoutGrid className="size-3.5" />
            {tFilters("showing", {
              shown: result.items.length,
              filtered: result.total,
              total: result.total,
            })}
          </p>
        </motion.div>

        {result.items.length === 0 ? (
          <p className="mt-16 text-center text-sm text-neutral-500">{tFilters("noResults")}</p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {result.items.map((professor, i) => (
              <motion.div
                key={professor.slug}
                className="h-full [&>*]:h-full"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: EASE_OUT, delay: (i % 3) * 0.08 }}
              >
                <ProfessorCard professor={professor} />
              </motion.div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <Pagination
            current={result.page}
            total={totalPages}
            onChange={goToPage}
            prevLabel={tFilters("prev")}
            nextLabel={tFilters("next")}
          />
        )}
      </section>
    </>
  );
}