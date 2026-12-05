import { Fragment } from "react";
import EditableRichText from "../editing/editable-rich-text";
// فقط http/https؛ جلوگیری از javascript: و مشابه
const SAFE_URL = /^https?:\/\//i;

function applyMarks(text, marks = []) {
  return marks.reduce((node, mark) => {
    if (mark.type === "bold") return <strong>{node}</strong>;
    if (mark.type === "italic") return <em>{node}</em>;
    if (mark.type === "link" && SAFE_URL.test(mark.attrs?.href ?? "")) {
      return (
        <a
          href={mark.attrs.href}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-brand underline underline-offset-2"
        >
          {node}
        </a>
      );
    }
    return node;
  }, text);
}

function renderChildren(node) {
  return (node.content ?? []).map((child, i) => renderNode(child, i));
}

function renderNode(node, key) {
  switch (node.type) {
    case "text":
      return <Fragment key={key}>{applyMarks(node.text, node.marks)}</Fragment>;
    case "paragraph":
      return (
        <p key={key} className="text-sm leading-8 text-neutral-600">
          {renderChildren(node)}
        </p>
      );
    case "heading": {
      const Tag = node.attrs?.level === 4 ? "h4" : "h3";
      return (
        <Tag key={key} className="text-sm font-bold text-neutral-800">
          {renderChildren(node)}
        </Tag>
      );
    }
    case "bulletList":
      return (
        <ul key={key} className="list-disc space-y-1 ps-5 text-sm leading-7 text-neutral-600">
          {renderChildren(node)}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} className="list-decimal space-y-1 ps-5 text-sm leading-7 text-neutral-600">
          {renderChildren(node)}
        </ol>
      );
    case "listItem":
      return <li key={key}>{renderChildren(node)}</li>;
    case "blockquote":
      return (
        <blockquote key={key} className="border-s-4 border-brand/30 ps-4 text-sm italic text-neutral-600">
          {renderChildren(node)}
        </blockquote>
      );
    default:
      return null; // نود ناشناخته نادیده گرفته می‌شود (طبق قرارداد)
  }
}

export default function RichTextBlock({ data, blockId }) {
  return (
    <EditableRichText blockId={blockId} doc={data.doc}>
      <div className="flex flex-col gap-3">{renderChildren(data.doc)}</div>
    </EditableRichText>
  );
}