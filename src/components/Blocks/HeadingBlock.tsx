"use client";

import type { InlineNode } from "@/contexts/EditorManager";
import { useEditor } from "@/contexts/EditorManager";
import { useEffect, useRef } from "react";
import { renderInlineHTML } from "./renderInline";

type HeadingLevel = "h1" | "h2" | "h3" | "h4";

const CLASSES: Record<HeadingLevel, string> = {
  h1: "text-4xl font-bold tracking-tight mt-8 mb-1",
  h2: "text-3xl font-bold tracking-tight mt-6 mb-1",
  h3: "text-2xl font-semibold tracking-tight mt-5 mb-0.5",
  h4: "text-xl font-semibold tracking-tight mt-4 mb-0.5",
};

const base =
  "relative w-full min-h-14 px-22 py-4 flex items-center flex-wrap cursor-text before:pointer-events-none before:absolute before:inset-0 before:flex before:items-center before:pl-22 before:text-foreground/25 before:font-normal before:transition-opacity before:duration-250";

const HeadingBlock = ({
  id,
  content,
  level,
}: {
  id: string;
  content: InlineNode[];
  level: HeadingLevel;
}) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const { selectedBlock } = useEditor();
  const isEmpty = !content[0]?.text;
  const showPlaceholder = selectedBlock === id && isEmpty;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = renderInlineHTML(content);
  }, [content, level]);

  const vis = showPlaceholder ? "before:opacity-100" : "before:opacity-0";

  if (level === "h1")
    return (
      <h1
        ref={ref}
        data-id={id}
        className={`${base} ${CLASSES.h1} ${vis} before:content-["Heading_1"]`}
      />
    );
  if (level === "h2")
    return (
      <h2
        ref={ref}
        data-id={id}
        className={`${base} ${CLASSES.h2} ${vis} before:content-["Heading_2"]`}
      />
    );
  if (level === "h3")
    return (
      <h3
        ref={ref}
        data-id={id}
        className={`${base} ${CLASSES.h3} ${vis} before:content-["Heading_3"]`}
      />
    );
  return (
    <h4
      ref={ref}
      data-id={id}
      className={`${base} ${CLASSES.h4} ${vis} before:content-["Heading_4"]`}
    />
  );
};

export default HeadingBlock;
