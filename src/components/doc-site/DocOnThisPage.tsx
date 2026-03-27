"use client";

import type { EditorBlock } from "@/contexts/EditorManager";

interface Heading {
  id: string;
  text: string;
  level: 1 | 2 | 3;
}

function getHeadings(blocks: EditorBlock[]): Heading[] {
  return blocks
    .filter((b) => b.type === "h1" || b.type === "h2" || b.type === "h3")
    .map((b) => {
      const text = b.content.map((n) => n.text).join("");
      const id = text
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
      const level = b.type === "h1" ? 1 : b.type === "h2" ? 2 : 3;
      return { id, text, level: level as 1 | 2 | 3 };
    });
}

export function DocOnThisPage({ blocks }: { blocks: EditorBlock[] }) {
  const headings = getHeadings(blocks);
  if (headings.length === 0) return null;

  return (
    <div className="w-48 shrink-0">
      <div className="sticky top-20">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-white/35">
          Nesta página
        </p>
        <nav className="space-y-0.5">
          {headings.map((h) => (
            <a
              key={h.id}
              href={`#${h.id}`}
              className={`block rounded py-0.5 text-xs text-white/45 transition-colors hover:text-white/80 ${
                h.level === 1 ? "" : h.level === 2 ? "pl-3" : "pl-5"
              }`}
            >
              {h.text}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
