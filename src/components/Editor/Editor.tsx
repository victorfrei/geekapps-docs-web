"use client";

import { useRef, type MouseEvent } from "react";
import { useEditor } from "@/contexts/EditorManager";
import EditorBuilder from "./EditorBuilder";

export default function Editor() {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const { setSelectedBlock, addBlock, removeBlock, updateBlock } = useEditor();

  const currentElement = () => {
    const selection = window.getSelection();
    if (!selection?.anchorNode) return;

    const node = selection.anchorNode;

    const element =
      node.nodeType === Node.TEXT_NODE
        ? node.parentElement
        : (node as HTMLElement);

    return element?.closest<HTMLElement>("[data-id]");
  };

  const handleOnClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (!target.dataset.id) return;
    setSelectedBlock(target.dataset.id);
  };

  const handleOnInput = () => {
    const elem = currentElement();
    if (!elem) return;

    const id = elem.dataset.id;
    if (!id) return;

    setSelectedBlock(id);
    updateBlock(id, { content: elem.textContent ?? "" });
  };

  const handleOnKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.shiftKey && e.key === "Enter") {
      e.preventDefault();

      const selection = window.getSelection();
      if (!selection || !selection.rangeCount) return;

      const range = selection.getRangeAt(0);
      range.deleteContents();

      const br = document.createElement("br");
      range.insertNode(br);

      range.setStartAfter(br);
      range.setEndAfter(br);
      selection.removeAllRanges();
      selection.addRange(range);

      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();

      const elem = currentElement();
      const newBlock = addBlock({
        type: "p",
        content: "",
      });

      setTimeout(() => {
        const newElem = document.querySelector<HTMLElement>(
          `[data-id="${newBlock.id}"]`,
        );
        if (!newElem) return;

        const selection = window.getSelection();
        if (!selection) return;

        const range = document.createRange();
        range.setStart(newElem, 0);
        range.collapse(true);

        selection.removeAllRanges();
        selection.addRange(range);
        setSelectedBlock(newBlock.id);
      }, 0);

      return;
    }

    if (e.key === "Backspace") {
      const elem = currentElement();
      if (!elem) return;

      if (elem.textContent === "") {
        e.preventDefault();
        removeBlock(elem.dataset.id!);
      }
    }
  };

  return (
    <div
      ref={editorRef}
      className="w-full h-fit flex flex-col justify-start items-start max-w-2xl mx-auto pt-40 pb-40 font-dm-sans gap-4 outline-none caret-blue-500"
      contentEditable
      suppressContentEditableWarning
      onClick={handleOnClick}
      onInput={handleOnInput}
      onKeyDown={handleOnKeyDown}
    >
      <EditorBuilder />
    </div>
  );
}
