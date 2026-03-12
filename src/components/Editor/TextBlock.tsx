"use client";

import { useEditor, type InlineNode } from "@/contexts/EditorManager";
import { useEffect, useRef } from "react";

const TextBlock = ({ id, content }: { id: string; content: InlineNode[] }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { selectedBlock } = useEditor();

  const renderContentToHTML = (content: InlineNode[]): string =>
    content
      .map((node) => {
        let html = node.text;

        if (node.styles?.includes("strikethrough")) html = `<s>${html}</s>`;
        if (node.styles?.includes("underline")) html = `<u>${html}</u>`;
        if (node.styles?.includes("italic")) html = `<em>${html}</em>`;
        if (node.styles?.includes("bold")) html = `<strong>${html}</strong>`;

        return `<span>${html}</span>`;
      })
      .join("");

  useEffect(() => {
    if (ref.current) {
      ref.current.innerHTML = renderContentToHTML(content);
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
      selectedBlock === id && !content[0].text
        ? `before:content-["Write,_type_'/'_for_commands…"] before:opacity-100`
        : `before:content-["Write,_type_'/'_for_commands…"] before:opacity-0`
    }`}
    />
  );
};

export default TextBlock;
