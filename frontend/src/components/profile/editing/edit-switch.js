"use client";

import { useEdit } from "./edit-context";

// در سایت عمومی view و در پنل edit را نشان می‌دهد
export default function EditSwitch({ view, edit }) {
  return useEdit() ? edit : view;
}
