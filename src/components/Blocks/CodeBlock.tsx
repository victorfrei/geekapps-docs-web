"use client";

import { useEditor } from "@/contexts/EditorManager";
import { common, createLowlight } from "lowlight";
import { useEffect, useRef } from "react";

const lowlight = createLowlight(common);

const LANGUAGES = [
  "plaintext",
  "javascript",
  "typescript",
  "python",
  "bash",
  "shell",
  "json",
  "css",
  "xml",
  "rust",
  "go",
  "java",
  "cpp",
  "c",
  "csharp",
  "php",
  "ruby",
  "swift",
  "kotlin",
  "sql",
  "yaml",
  "markdown",
  "graphql",
];

export { LANGUAGES };

type HastNode =
  | { type: "text"; value: string }
  | {
      type: "element";
      tagName: string;
      properties: { className?: string[] };
      children: HastNode[];
    };

function nodesToHTML(nodes: HastNode[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text")
        return node.value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
      const cls = node.properties?.className?.join(" ") ?? "";
      return `<span class="${cls}">${nodesToHTML(node.children)}</span>`;
    })
    .join("");
}

function highlightToHTML(lang: string, code: string): string {
  try {
    const tree = lowlight.highlight(lang, code);
    return nodesToHTML(tree.children as HastNode[]);
  } catch {
    return code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
}

// shared style so textarea and highlight layer are pixel-perfect aligned
const AREA_STYLE: React.CSSProperties = {
  fontFamily: "var(--font-mono, monospace)",
  fontSize: "0.875rem",
  lineHeight: "1.625",
  padding: "12px 16px 16px",
  tabSize: 2,
};

const CodeBlock = ({
  id,
  content,
  language = "plaintext",
}: {
  id: string;
  content: { text: string }[];
  language?: string;
}) => {
  const {
    updateBlock,
    addBlock,
    removeBlock,
    blocks,
    setSelectedBlock,
    setSelectionRect,
  } = useEditor();
  const highlightRef = useRef<HTMLElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);

  const code = content.map((n) => n.text).join("");

  // sync highlight layer
  useEffect(() => {
    const el = highlightRef.current;
    if (!el) return;
    el.innerHTML = code ? highlightToHTML(language, code) : "";
  }, [code, language]);

  // auto-grow textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${ta.scrollHeight}px`;
  }, [code]);

  const showBubble = () => {
    setSelectedBlock(id);
    const el = blockRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSelectionRect(new DOMRect(r.left, r.top, r.width, 0));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Backspace/Delete on empty block → remove block, focus previous
    if ((e.key === "Backspace" || e.key === "Delete") && code === "") {
      e.preventDefault();
      const idx = blocks.findIndex((b) => b.id === id);
      const prev = blocks[idx - 1];
      removeBlock(id);
      if (prev) {
        requestAnimationFrame(() => {
          const prevEl = document.querySelector<HTMLElement>(
            `[data-id="${prev.id}"]`,
          );
          prevEl?.focus();
        });
      }
      return;
    }

    // Tab → 2 spaces
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = code.slice(0, start) + "  " + code.slice(end);
      updateBlock(id, { content: [{ text: next }] });
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
      return;
    }

    // Shift+Enter → new block below
    if (e.key === "Enter" && e.shiftKey) {
      e.preventDefault();
      addBlock({ type: "p", content: [{ text: "" }] });
    }
    // plain Enter: default textarea behaviour (inserts \n naturally)
  };

  return (
    // contentEditable=false isolates from the parent editor div
    <div
      ref={blockRef}
      data-id={id}
      contentEditable={false}
      onMouseDown={showBubble}
      className="relative w-full font-mono text-sm rounded-2xl overflow-clip "
    >
      {/* stacked: highlight layer behind, textarea on top */}
      <div className="relative">
        <pre aria-hidden className="pointer-events-none select-none m-0 w-full">
          <code
            ref={highlightRef}
            className="hljs block whitespace-pre-wrap"
            style={AREA_STYLE}
          />
        </pre>
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) =>
            updateBlock(id, { content: [{ text: e.target.value }] })
          }
          onKeyDown={handleKeyDown}
          onFocus={showBubble}
          onBlur={(e) => {
            if (
              !(e.relatedTarget as Element | null)?.closest(
                "[data-bubble-menu]",
              )
            ) {
              setSelectionRect(null);
            }
          }}
          spellCheck={false}
          rows={1}
          placeholder="// write code here…"
          className="absolute w-full inset-0 bg-gray-100 dark:bg-gray-800 caret-blue-400 resize-none outline-none! border-0! ring-0! whitespace-pre-wrap placeholder:text-foreground/25 overflow-hidden"
          style={AREA_STYLE}
        />
      </div>
    </div>
  );
};

export default CodeBlock;
