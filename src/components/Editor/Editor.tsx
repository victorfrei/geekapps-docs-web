"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import TextBlock from "./TextBlock";
import { renderToString } from "react-dom/server";
import { useEditor } from "@/contexts/EditorManager";

export default function Editor() {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const { selectedBlock, setSelectedBlock } = useEditor();

  const handleOnClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!e.target) return;
    const target = e.target as HTMLElement;
    if (!target.dataset.id) return;
    setSelectedBlock(target.dataset.id);
  };

  console.log(selectedBlock);

  return (
    <div
      ref={editorRef}
      className="w-full h-fit flex flex-col justify-start items-start max-w-2xl mx-auto pt-40 pb-40 font-dm-sans gap-4 outline-none caret-blue-500"
      contentEditable
      suppressContentEditableWarning
      onClick={handleOnClick}
    >
      <TextBlock />
    </div>
  );
}
