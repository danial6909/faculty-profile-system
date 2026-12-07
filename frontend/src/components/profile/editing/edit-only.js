"use client";

import { useEdit } from "./edit-context";

// محتوایی که فقط در حالت ویرایش نشان داده می‌شود
export default function EditOnly({ children }) {
  return useEdit() ? children : null;
}