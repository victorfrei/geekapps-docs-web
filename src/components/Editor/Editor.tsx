"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { useEditor } from "@/contexts/EditorManager";
import EditorBuilder from "./EditorBuilder";
import BubbleMenu from "./BubbleMenu";
import { deleteBackward, insertText } from "./Core/inline";

export default function Editor() {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const {
    setSelectedBlock,
    addBlock,
    removeBlock,
    updateBlock,
    setSelectionRect,
  } = useEditor();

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

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      const elem = currentElement();
      if (!elem?.dataset.id) return;

      setSelectedBlock(elem.dataset.id);

      if (!selection || selection.isCollapsed) {
        setSelectionRect(null);
        return;
      }

      const range = selection.getRangeAt(0);
      setSelectionRect(range.getBoundingClientRect());
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    return () =>
      document.removeEventListener("selectionchange", handleSelectionChange);
  }, []);

  // const handleOnInput = () => {
  //   const elem = currentElement();
  //   if (!elem) return;

  //   const id = elem.dataset.id;
  //   if (!id) return;

  //   setSelectedBlock(id);
  //   updateBlock(id, { content: insertText(elem.textContent) });
  // };

  const handleBeforeInput = (e: React.InputEvent<HTMLDivElement>) => {
    const event = e.nativeEvent as InputEvent;

    const elem = currentElement();
    if (!elem) return;

    const id = elem.dataset.id;
    if (!id) return;

    setSelectedBlock(id);

    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);

    const preRange = document.createRange();
    preRange.setStart(elem, 0);
    preRange.setEnd(range.startContainer, range.startOffset);

    const offset = preRange.toString().length;

    // inserir texto
    if (event.inputType === "insertText" && event.data) {
      e.preventDefault();

      updateBlock(id, (block) => ({
        content: insertText(block.content, offset, event.data!),
      }));

      return;
    }

    // shift+enter -> line break
    if (event.inputType === "insertLineBreak") {
      e.preventDefault();

      updateBlock(id, (block) => ({
        content: insertText(block.content, offset, "\n"),
      }));

      return;
    }

    // enter -> novo bloco
    if (event.inputType === "insertParagraph") {
      e.preventDefault();

      const newBlock = addBlock({
        type: "p",
        content: [{ text: "" }],
      });

      requestAnimationFrame(() => {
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
      });

      return;
    }

    // backspace
    if (event.inputType === "deleteContentBackward") {
      if ((elem.textContent ?? "") === "") {
        e.preventDefault();
        removeBlock(id);
        return;
      }

      e.preventDefault();

      updateBlock(id, (block) => ({
        content: deleteBackward(block.content, offset),
      }));

      return;
    }
  };

  return (
    <div
      ref={editorRef}
      className="w-full h-full flex flex-col justify-start items-start max-w-2xl pt-40 pb-40 font-dm-sans gap-4 outline-none caret-blue-500 mx-auto"
      contentEditable
      suppressContentEditableWarning
      // onInput={handleOnInput}
      onBeforeInput={handleBeforeInput}
      // onKeyDown={handleOnKeyDown}
    >
      <EditorBuilder />
      <BubbleMenu />
    </div>
  );
}
