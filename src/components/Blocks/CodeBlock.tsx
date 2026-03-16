"use client";

import { useEditor } from "@/contexts/EditorManager";
import { type Highlighter, createHighlighter } from "shiki";
import { useEffect, useRef, useState } from "react";

const LANGUAGES = [
  "automatic",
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

export function detectLanguage(code: string): string {
  if (!code.trim()) return "plaintext";
  if (/^\s*[\[{]/.test(code) && /[}\]][\s,]*$/.test(code)) return "json";
  if (
    /import\s+\S|from\s+['"]|export\s+(default|const|function|class|type|interface)/.test(
      code,
    )
  )
    return "typescript";
  if (/const\s+|let\s+|var\s+|function\s+\w|=>\s*\{/.test(code))
    return "javascript";
  if (/def\s+\w+\s*\(|import\s+\w+$|class\s+\w+:|\bprint\(/.test(code))
    return "python";
  if (/#include|int\s+main\s*\(|printf\s*\(|std::/.test(code)) return "cpp";
  if (/\bpackage\s+\w|func\s+\w+\s*\(| :=|fmt\./.test(code)) return "go";
  if (/\bfn\s+\w+|let\s+mut\s|use\s+std::|impl\s+\w/.test(code)) return "rust";
  if (
    /\bSELECT\b.*\bFROM\b|\bINSERT\s+INTO\b|\bCREATE\s+TABLE\b/i.test(code)
  )
    return "sql";
  if (/<\?php|\$\w+\s*=/.test(code)) return "php";
  if (/^<[a-zA-Z]|<!DOCTYPE/m.test(code)) return "xml";
  if (/^\s*[.#@]\w|:\s*[\w"'].*;/m.test(code)) return "css";
  if (/^(#!\/|#\s*!\/)/.test(code)) return "bash";
  if (/^---\s*$|^\s{2,}-\s/m.test(code)) return "yaml";
  return "plaintext";
}

// singleton highlighter promise
let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ["github-dark", "github-light"],
      langs: LANGUAGES.filter((l) => l !== "automatic") as Parameters<
        typeof createHighlighter
      >[0]["langs"],
    });
  }
  return highlighterPromise;
}

type Token = { content: string; color: string };
type Line = Token[];

function tokenize(
  highlighter: Highlighter,
  lang: string,
  code: string,
  theme: "github-dark" | "github-light",
): Line[] {
  const result = highlighter.codeToTokens(code, {
    lang: (LANGUAGES.includes(lang) ? lang : "plaintext") as Parameters<
      typeof highlighter.codeToTokens
    >[1]["lang"],
    theme,
  });
  return result.tokens.map((line) =>
    line.map((t) => ({ content: t.content, color: t.color ?? "inherit" })),
  );
}

// shared style so highlight layer and textarea are pixel-perfect aligned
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
    insertAfter,
    removeBlock,
    blocks,
    setSelectedBlock,
    setSelectionRect,
  } = useEditor();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const [highlighter, setHighlighter] = useState<Highlighter | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [isDark, setIsDark] = useState(
    () =>
      typeof window !== "undefined" &&
      document.documentElement.classList.contains("dark"),
  );

  const code = content.map((n) => n.text).join("");

  // load shiki highlighter once
  useEffect(() => {
    getHighlighter().then(setHighlighter);
  }, []);

  // watch for dark/light class changes on <html>
  useEffect(() => {
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    obs.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  // re-tokenize whenever code, language, highlighter, or theme changes
  useEffect(() => {
    if (!highlighter) return;
    if (!code) {
      setLines([]);
      return;
    }
    const effectiveLang =
      language === "automatic" || !language
        ? detectLanguage(code)
        : language;
    setLines(
      tokenize(
        highlighter,
        effectiveLang,
        code,
        isDark ? "github-dark" : "github-light",
      ),
    );
  }, [code, language, highlighter, isDark]);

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
      insertAfter(id, { type: "p", content: [{ text: "" }] });
    }
    // plain Enter: default textarea behaviour (inserts \n naturally)
  };

  return (
    <div
      ref={blockRef}
      data-id={id}
      contentEditable={false}
      onMouseDown={showBubble}
      className="relative w-full min-h-14 px-22 font-mono text-sm rounded-2xl overflow-clip"
    >
      {/* stacked: highlight layer behind, textarea on top */}
      <div className="relative">
        <pre
          aria-hidden
          className="pointer-events-none select-none m-0 w-full bg-gray-100 dark:bg-gray-100/5 rounded-2xl"
        >
          <code className="block whitespace-pre-wrap" style={AREA_STYLE}>
            {lines.length === 0 && "\n"}
            {lines.map((line, li) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: stable by position
              <span key={li}>
                {line.map((token, ti) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: stable by position
                  <span key={ti} style={{ color: token.color }}>
                    {token.content}
                  </span>
                ))}
                {li < lines.length - 1 && "\n"}
              </span>
            ))}
          </code>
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
          className="absolute w-full inset-0 bg-transparent caret-blue-400 rounded-2xl resize-none outline-none! border-0! ring-0! whitespace-pre-wrap placeholder:text-white/25 overflow-hidden"
          style={{ ...AREA_STYLE, color: "transparent" }}
        />
      </div>
    </div>
  );
};

export default CodeBlock;
