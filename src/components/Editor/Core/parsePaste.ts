import type {
  BlockType,
  EditorBlock,
  InlineNode,
  InlineStyle,
} from "@/contexts/EditorManager";

type BlockData = Omit<EditorBlock, "id">;

// ---------------------------------------------------------------------------
// Inline node parser
// Walks a subtree collecting text with bold/italic/underline/strikethrough,
// color, and href from nested elements.
// ---------------------------------------------------------------------------
function parseInlineNodes(root: Node): InlineNode[] {
  const nodes: InlineNode[] = [];

  function walk(
    node: Node,
    styles: InlineStyle[],
    href: string | undefined,
    color: string | undefined,
  ) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (!text) return;
      const inline: InlineNode = { text };
      if (styles.length > 0) inline.styles = [...styles];
      if (href) inline.href = href;
      if (color) inline.color = color;
      nodes.push(inline);
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as Element;
    const tag = el.tagName.toLowerCase();

    if (tag === "br") {
      nodes.push({ text: "\n" });
      return;
    }

    const nextStyles = [...styles];
    let nextHref = href;
    let nextColor = color;

    if (tag === "strong" || tag === "b") nextStyles.push("bold");
    else if (tag === "em" || tag === "i") nextStyles.push("italic");
    else if (tag === "u") nextStyles.push("underline");
    else if (tag === "s" || tag === "del" || tag === "strike")
      nextStyles.push("strikethrough");
    else if (tag === "a")
      nextHref = (el as HTMLAnchorElement).href || undefined;
    else if (tag === "code") nextStyles.push("code");

    const inlineColor = (el as HTMLElement).style?.color;
    if (inlineColor) nextColor = inlineColor;

    for (const child of Array.from(node.childNodes)) {
      walk(child, nextStyles, nextHref, nextColor);
    }
  }

  walk(root, [], undefined, undefined);

  return nodes.length > 0 ? nodes : [{ text: "" }];
}

// ---------------------------------------------------------------------------
// Block-level HTML → BlockData[]
// ---------------------------------------------------------------------------
const BLOCK_TAGS = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "div",
  "blockquote",
  "pre",
  "ul",
  "ol",
  "li",
]);

const CONTAINER_TAGS = new Set([
  "body",
  "html",
  "article",
  "section",
  "main",
  "header",
  "footer",
  "nav",
  "aside",
  "figure",
  "details",
  "summary",
]);

export function parsePastedHTML(html: string): BlockData[] {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const blocks: BlockData[] = [];

  function walk(node: Node) {
    // Plain text node at block level
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (text) blocks.push({ type: "p", content: [{ text }] });
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as Element;
    const tag = el.tagName.toLowerCase();

    // Transparent containers — just recurse
    if (CONTAINER_TAGS.has(tag)) {
      for (const child of Array.from(el.childNodes)) walk(child);
      return;
    }

    // Headings
    if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
      blocks.push({ type: tag as BlockType, content: parseInlineNodes(el) });
      return;
    }

    // Paragraph
    if (tag === "p") {
      const content = parseInlineNodes(el);
      if (content.some((n) => n.text)) blocks.push({ type: "p", content });
      return;
    }

    // Div: recurse if it has block children, otherwise treat as paragraph
    if (tag === "div") {
      const hasBlockChild = Array.from(el.childNodes).some(
        (c) =>
          c.nodeType === Node.ELEMENT_NODE &&
          BLOCK_TAGS.has((c as Element).tagName.toLowerCase()),
      );
      if (hasBlockChild) {
        for (const child of Array.from(el.childNodes)) walk(child);
      } else {
        const content = parseInlineNodes(el);
        if (content.some((n) => n.text)) blocks.push({ type: "p", content });
      }
      return;
    }

    // Blockquote — each inner <p> becomes its own quote block
    if (tag === "blockquote") {
      const ps = Array.from(el.querySelectorAll(":scope > p"));
      if (ps.length > 0) {
        for (const p of ps)
          blocks.push({ type: "quote", content: parseInlineNodes(p) });
      } else {
        blocks.push({ type: "quote", content: parseInlineNodes(el) });
      }
      return;
    }

    // Pre / code block
    if (tag === "pre") {
      const codeEl = el.querySelector("code");
      const text = (codeEl ?? el).textContent ?? "";
      const cls = (codeEl ?? el).className ?? "";
      const langMatch = cls.match(/language-(\w+)/);
      blocks.push({
        type: "code",
        content: [{ text }],
        language: langMatch?.[1],
      });
      return;
    }

    // Lists — single block with multiple items
    if (tag === "ul" || tag === "ol") {
      const type: BlockType = tag === "ul" ? "bullet-list" : "numbered-list";
      const listItems = Array.from(el.querySelectorAll(":scope > li"));
      if (listItems.length > 0) {
        blocks.push({
          type,
          content: [{ text: "" }],
          items: listItems.map((li) => parseInlineNodes(li)),
        });
      }
      return;
    }

    // Standalone anchor → link block
    if (tag === "a") {
      const href = (el as HTMLAnchorElement).href || undefined;
      blocks.push({ type: "link", content: parseInlineNodes(el), href });
      return;
    }

    // Fallback: recurse children
    for (const child of Array.from(el.childNodes)) walk(child);
  }

  walk(doc.body);
  return blocks;
}

// ---------------------------------------------------------------------------
// Plain text → BlockData[]
// ---------------------------------------------------------------------------
export function parsePastedText(text: string): BlockData[] {
  return text
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => ({ type: "p" as BlockType, content: [{ text: line }] }));
}
