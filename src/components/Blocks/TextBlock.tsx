"use client";

import type { InlineNode } from "@/contexts/EditorManager";
import { useEditor } from "@/contexts/EditorManager";
import { useEffect, useRef } from "react";
import { renderInlineHTML } from "./renderInline";

const TextBlock = ({ id, content }: { id: string; content: InlineNode[] }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { selectedBlock } = useEditor();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = renderInlineHTML(content);
  }, [content]);

  return (
    <p
      ref={ref}
      data-id={id}
      className={`relative w-full py-0.5 cursor-text
    before:pointer-events-none before:absolute before:top-0 before:left-0 before:w-full
    before:py-0.5 before:text-foreground/30 before:transition-opacity before:duration-250
    ${
      selectedBlock === id && !content[0]?.text
        ? `before:content-["Write,_type_'/'_for_commands…"] before:opacity-100`
        : `before:content-["Write,_type_'/'_for_commands…"] before:opacity-0`
    }`}
    />
  );
};

export default TextBlock;
