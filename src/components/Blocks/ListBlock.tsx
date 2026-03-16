"use client";

import type { InlineNode } from "@/contexts/EditorManager";
import { useEditor } from "@/contexts/EditorManager";
import { useEffect, useRef } from "react";
import { renderInlineHTML } from "./renderInline";

const ListBlock = ({
  id,
  content,
  ordered,
  index,
}: {
  id: string;
  content: InlineNode[];
  ordered: boolean;
  index?: number;
}) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { selectedBlock } = useEditor();
  const isEmpty = !content[0]?.text;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = renderInlineHTML(content);
  }, [content]);

  return (
    <div className="flex items-center gap-2 w-full px-22">
      <span className="shrink-0 select-none text-foreground/50 text-sm leading-6">
        {ordered ? `${(index ?? 0) + 1}.` : "•"}
      </span>
      <p
        ref={ref}
        data-id={id}
        className={`relative flex-1 min-h-14 py-4 cursor-text
          before:pointer-events-none before:absolute before:inset-0 before:flex before:items-center
          before:text-foreground/30 before:transition-opacity before:duration-250
          before:content-["List_item…"]
          ${selectedBlock === id && isEmpty ? "before:opacity-100" : "before:opacity-0"}
        `}
      />
    </div>
  );
};

export default ListBlock;
