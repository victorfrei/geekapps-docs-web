import type { InlineNode } from "@/contexts/EditorManager";
import { expandNodes } from "../Editor/Core/inline";

export function renderInlineHTML(content: InlineNode[]): string {
  return expandNodes(content)
    .map((node) => {
      if ("type" in node && node.type === "br") return "<br>";

      const n = node as InlineNode;
      let inner = n.text
        .replace(/ $/, "\u00a0")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      if (n.styles?.includes("strikethrough")) inner = `<s>${inner}</s>`;
      if (n.styles?.includes("code")) inner = `<code style="font-family:var(--font-geist-mono,monospace);font-size:0.875em;background-color:rgba(120,120,120,0.15);padding:0.1em 0.35em;border-radius:0.25em;color:inherit">${inner}</code>`;
      if (n.styles?.includes("underline")) inner = `<u>${inner}</u>`;
      if (n.styles?.includes("italic")) inner = `<em>${inner}</em>`;
      if (n.styles?.includes("bold")) inner = `<strong>${inner}</strong>`;

      const style = [
        n.color ? `color:${n.color}` : "",
        n.highlight && n.highlight !== "transparent"
          ? `background-color:${n.highlight}`
          : "",
      ]
        .filter(Boolean)
        .join(";");

      if (n.href)
        return `<a href="${n.href}"${style ? ` style="${style}"` : ""} target="_blank" rel="noopener noreferrer">${inner}</a>`;

      return `<span${style ? ` style="${style}"` : ""}>${inner}</span>`;
    })
    .join("");
}
