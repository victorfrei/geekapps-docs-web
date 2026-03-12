"use client";

import { useEditor } from "@/contexts/EditorManager";
import { useEffect, useRef, type CSSProperties } from "react";

const TextBlock = ({
  id,
  text,
  className,
  style,
}: {
  id: string;
  text: string;
  className?: string;
  style?: CSSProperties;
}) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { selectedBlock } = useEditor();

  useEffect(() => {
    if (ref.current) {
      ref.current.textContent = text;
    }
  }, []);

  return (
    <p
      ref={ref}
      data-id={id}
      className={`relative w-full text-foreground/40 py-4 cursor-text
    before:pointer-events-none before:absolute before:top-0 before:left-0 before:w-full
    before:py-4 before:text-foreground/30 before:transition-opacity before:duration-250
    ${
      selectedBlock === id && !text
        ? `before:content-["Write,_type_'/'_for_commands…"] before:opacity-100`
        : `before:content-["Write,_type_'/'_for_commands…"] before:opacity-0`
    } ${className}`}
      style={style}
    />
  );
};

export default TextBlock;
