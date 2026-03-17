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
      if (n.styles?.includes("code"))
        inner = `<code style="font-family:var(--font-geist-mono,monospace);background-color:rgba(120,120,120,0.15);padding:0.3em 0.5em;border-radius:calc(var(--radius) * 0.8);color:inherit">${inner}</code>`;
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

      if (n.href) {
        const linkStyle = [
          "color:#3b82f6",
          "text-decoration:underline",
          "text-underline-offset:3px",
          style,
        ]
          .filter(Boolean)
          .join(";");
        return `<a href="${n.href}" style="${linkStyle}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
      }

      return `<span${style ? ` style="${style}"` : ""}>${inner}</span>`;
    })
    .join("");
}
