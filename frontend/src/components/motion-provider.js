"use client";

import { MotionConfig } from "framer-motion";

// اگر کاربر «کاهش حرکت» را در سیستم‌عامل روشن کرده، همه‌ی انیمیشن‌های Framer Motion خاموش می‌شوند
export default function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}