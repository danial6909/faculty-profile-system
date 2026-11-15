"use client";

import { useEffect, useRef, useState } from "react";

const HEADER_HEIGHT = 64; // باید با ارتفاع واقعی هدر (کلاس h-16) یکی باشه
const STICK_AFTER = 120;

export default function DelayedStickyHeader({ children }) {
  const [translateY, setTranslateY] = useState(0);
  const [transitioning, setTransitioning] = useState(false);

  const tickingRef = useRef(false);
  const prevStuckRef = useRef(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const isStuck = y > STICK_AFTER;

      // فقط دقیقاً لحظه‌ی عبور از مرز چسبیدن/رهاشدن رو انیمیت می‌کنیم؛
      // در بقیه‌ی زمان (دنبال‌کردن معمولیِ اسکرول) transition نداره تا
      // دقیقاً هم‌زمان با انگشت/ماوس حرکت کنه، نه با تأخیر.
      if (isStuck !== prevStuckRef.current) {
        prevStuckRef.current = isStuck;
        setTransitioning(true);
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setTransitioning(false), 320);
      }

      setTranslateY(isStuck ? 0 : -Math.min(y, HEADER_HEIGHT));
      tickingRef.current = false;
    };

    const handleScroll = () => {
      if (tickingRef.current) return;
      tickingRef.current = true;
      requestAnimationFrame(update);
    };

    handleScroll(); // وضعیت اولیه (مثلاً اگه صفحه با اسکرول قبلی رفرش بشه)
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <>
      {/* فاصله‌ی ثابت و همیشگی معادل ارتفاع هدر — هیچ‌وقت toggle نمی‌شه،
          پس هیچ تغییر اندازه‌ای توی صفحه رخ نمی‌ده (نه scroll anchoring، نه
          چشمک زدن). */}
      <div style={{ height: HEADER_HEIGHT }} aria-hidden="true" />
      <div
        className={`fixed inset-x-0 top-0 z-40 will-change-transform ${
          transitioning ? "transition-transform duration-300 ease-out" : ""
        }`}
        style={{ transform: `translateY(${translateY}px)` }}
      >
        {children}
      </div>
    </>
  );
}