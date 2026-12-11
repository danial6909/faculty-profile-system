"use client";

import { motion } from "framer-motion";
import { useEdit } from "./editing/edit-context";

// ظاهر شدن نرم هنگام اسکرول. در حالت ویرایش بی‌اثر است تا اضافه/حذف بلوک پرش نکند.
export default function Reveal({ children, delay = 0, className }) {
  const edit = useEdit();
  if (edit) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}