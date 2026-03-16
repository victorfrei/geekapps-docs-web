"use client";

import type { InlineNode } from "@/contexts/EditorManager";
import { useEditor } from "@/contexts/EditorManager";
import { useEffect, useRef } from "react";
import { renderInlineHTML } from "./renderInline";

const LinkBlock = ({
  id,
  content,
  href,
}: {
  id: string;
  content: InlineNode[];
  href?: string;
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
      title={href}
      className={`relative w-full min-h-14 cursor-text px-22 py-4
        text-blue-400 underline underline-offset-2 decoration-blue-400/50
        before:pointer-events-none before:absolute before:inset-0 before:flex before:items-center before:pl-22
        before:text-foreground/30 before:no-underline before:transition-opacity before:duration-250
        before:content-["Link_text…"]
        ${selectedBlock === id && isEmpty ? "before:opacity-100" : "before:opacity-0"}
      `}
    />
  );
};

export default LinkBlock;
