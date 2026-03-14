"use client";

import type { InlineNode } from "@/contexts/EditorManager";
import { useEditor } from "@/contexts/EditorManager";
import { useEffect, useRef } from "react";
import { renderInlineHTML } from "./renderInline";

const QuoteBlock = ({ id, content }: { id: string; content: InlineNode[] }) => {
  const ref = useRef<HTMLQuoteElement>(null);
  const { selectedBlock } = useEditor();
  const isEmpty = !content[0]?.text;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = renderInlineHTML(content);
  }, [content]);

  return (
    <blockquote
      ref={ref}
      data-id={id}
      className={`relative w-full cursor-text pl-4 border-l-2 border-foreground/30 italic text-foreground/70 py-0.5
        before:pointer-events-none before:absolute before:top-0 before:left-4 before:w-full
        before:py-0.5 before:text-foreground/30 before:not-italic before:transition-opacity before:duration-250
        before:content-["Quote…"]
        ${selectedBlock === id && isEmpty ? "before:opacity-100" : "before:opacity-0"}
      `}
    />
  );
};

export default QuoteBlock;
