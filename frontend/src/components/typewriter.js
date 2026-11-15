"use client";

import { useEffect, useMemo, useState } from "react";

export default function Typewriter({
  text,
  typeSpeed = 70,
  deleteSpeed = 30,
  pause = 2000, // مکث بعد از تکمیل متن
  gap = 500, // مکث بعد از پاک شدن کامل
}) {
  const chars = useMemo(() => Array.from(text), [text]);
  const [count, setCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    // احترام به تنظیم کاهش حرکت در سیستم‌عامل
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(chars.length);
      return;
    }

    let delay = deleting ? deleteSpeed : typeSpeed;
    let next = () => setCount((c) => c + (deleting ? -1 : 1));

    if (!deleting && count === chars.length) {
      delay = pause;
      next = () => setDeleting(true);
    } else if (deleting && count === 0) {
      delay = gap;
      next = () => setDeleting(false);
    }

    const id = setTimeout(next, delay);
    return () => clearTimeout(id);
  }, [count, deleting, chars.length, typeSpeed, deleteSpeed, pause, gap]);

  return (
    <>
      {/* متن کامل برای اسکرین‌ریدر و سئو */}
      <span className="sr-only">{text}</span>

      {/* متن نامرئی فضا را رزرو می‌کند تا صفحه با تایپ کردن بالا و پایین نپرد */}
      <span className="relative block" aria-hidden="true">
        <span className="invisible">{text}</span>
        <span className="absolute inset-0">
          {chars.slice(0, count).join("")}
          <span className="caret-blink ms-1 inline-block h-[0.85em] w-[3px] translate-y-[0.1em] rounded-full bg-secondary-300" />
        </span>
      </span>
    </>
  );
}