export const EMPTY_DOC = { type: "doc", content: [] };

const inlineText = (node) =>
  (node?.content ?? []).map((n) => (n.type === "text" ? n.text : inlineText(n))).join("");

// سند Tiptap → متن ساده (هر خط یک پاراگراف؛ آیتم فهرست با "- ")
export function docToText(doc) {
  const lines = [];
  for (const node of doc?.content ?? []) {
    if (node.type === "bulletList" || node.type === "orderedList") {
      for (const item of node.content ?? []) lines.push(`- ${inlineText(item)}`);
    } else {
      lines.push(inlineText(node));
    }
  }
  return lines.join("\n");
}

// متن ساده → سند Tiptap
export function textToDoc(text) {
  const content = [];
  let list = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      list = null;
      continue;
    }
    const bullet = line.match(/^[-•*]\s+(.*)$/);
    if (bullet) {
      if (!list) {
        list = { type: "bulletList", content: [] };
        content.push(list);
      }
      list.content.push({
        type: "listItem",
        content: [{ type: "paragraph", content: [{ type: "text", text: bullet[1] }] }],
      });
    } else {
      list = null;
      content.push({ type: "paragraph", content: [{ type: "text", text: line }] });
    }
  }
  return { type: "doc", content };
}