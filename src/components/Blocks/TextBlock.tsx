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
      className={`relative w-full min-h-14 py-4 px-22 cursor-text
    before:pointer-events-none before:absolute before:inset-0 before:flex before:items-center
    before:text-foreground/30 before:transition-opacity before:translate-x-23 before:duration-250
    ${
      selectedBlock === id && !content[0]?.text
        ? `before:content-["Write,_type_'/'_for_commands…"] before:opacity-100`
        : ``
    }
    ${
      !content[0]?.text && selectedBlock !== id
        ? `hover:before:content-["Click_to_interact"] hover:before:opacity-100`
        : ``
    }
    
    `}
    />
  );
};

export default TextBlock;
