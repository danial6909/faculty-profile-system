"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEdit } from "./edit-context";

// خارج از پنل فقط یک div ساده است؛ در پنل اضافه/حذف/جابه‌جایی انیمیشن می‌گیرد.
// فرزندان باید با <AnimatedItem key=...> بیایند.
export function AnimatedItems({ children, className }) {
  const edit = useEdit();
  if (!edit) return <div className={className}>{children}</div>;
  return (
    <div className={className}>
      <AnimatePresence initial={false}>{children}</AnimatePresence>
    </div>
  );
}

export function AnimatedItem({ children }) {
  const edit = useEdit();
  if (!edit) return children;
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, scale: 0.97, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
    >
      {children}
    </motion.div>
  );
}