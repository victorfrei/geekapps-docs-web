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
    <p
      ref={ref}
      data-id={id}
      data-marker={ordered ? `${(index ?? 0) + 1}.` : "•"}
      className={`relative w-full min-h-14 cursor-text px-22 pl-28 py-4
        after:pointer-events-none after:absolute after:inset-0 after:flex after:items-center after:pl-28
        after:text-foreground/30 after:transition-opacity after:duration-250
        after:content-['List_item…']
        ${selectedBlock === id && isEmpty ? "after:opacity-100" : "after:opacity-0"}
      `}
    />
  );
};

export default ListBlock;
