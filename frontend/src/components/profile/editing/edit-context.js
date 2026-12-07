"use client";

import { createContext, useContext } from "react";

// وقتی Provider نباشد (سایت عمومی) null است و همه‌ی کامپوننت‌ها فقط نمایش می‌دهند
const EditContext = createContext(null);

export const EditProvider = EditContext.Provider;

export function useEdit() {
  return useContext(EditContext);
}