"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

// شمارش از صفر تا مقدار نهایی، هنگامی که وارد دید شد. متن اولیه همان مقدار نهایی است (برای SEO و بدون JS).
export default function Counter({ value, locale }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const format = (n) => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US").format(n);

  useEffect(() => {
    if (!inView || reduce || !ref.current) return;
    const el = ref.current;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = format(Math.round(v));
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value, locale]);

  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
    </span>
  );
}