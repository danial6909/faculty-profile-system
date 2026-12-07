"use client";

import Editable from "./editable";
import { useEdit } from "./edit-context";
import { docToText } from "@/lib/profile/rich-text-convert";

// در سایت عمومی همان رندر ایستا (children)؛ در پنل یک کادر متن قابل‌ویرایش
export default function EditableRichText({ blockId, doc, children }) {
  const edit = useEdit();
  if (!edit) return children;

  return (
    <Editable
      as="div"
      multiline
      className="min-h-[3rem] text-sm leading-8 text-neutral-600"
      value={docToText(doc)}
      target={{ block: blockId, path: ["doc"], kind: "richtext" }}
      placeholder={
        edit.locale === "en"
          ? "Write the text here… (start a line with - for a list)"
          : "متن را اینجا بنویس… (برای فهرست، خط را با - شروع کن)"
      }
    />
  );
}