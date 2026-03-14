"use client";

import { useCallback, useEffect, useRef, type MouseEvent } from "react";
import { useEditor } from "@/contexts/EditorManager";
import EditorBuilder from "./EditorBuilder";
import BubbleMenu from "./BubbleMenu";
import HandleMenu from "./HandleMenu";
import {
  deleteBackward,
  deleteRange,
  getOffsetWithBreaks,
  insertText,
  setCaret,
} from "./Core/inline";

export default function Editor() {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const {
    blocks,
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
      // textarea handles its own selection/focus — don't interfere
      if (document.activeElement instanceof HTMLTextAreaElement) return;

      const selection = window.getSelection();
      const elem = currentElement();
      if (!elem?.dataset.id) return;

      setSelectedBlock(elem.dataset.id);

      if (!selection || selection.isCollapsed) {
        setSelectionRect(null);
        return;
      }

      const range = selection.getRangeAt(0);
      const startRange = document.createRange();
      startRange.setStart(range.startContainer, range.startOffset);
      startRange.collapse(true);
      setSelectionRect(startRange.getBoundingClientRect());
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    return () =>
      document.removeEventListener("selectionchange", handleSelectionChange);
  }, []);

  const handleBeforeInput = useCallback(
    (event: InputEvent) => {
      // leave textarea/input alone (e.g. CodeBlock uses a textarea)
      if (
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLInputElement
      )
        return;

      const elem = currentElement();
      if (!elem) return;

      const id = elem.dataset.id;
      if (!id) return;

      setSelectedBlock(id);

      const selection = window.getSelection();
      if (!selection || !selection.rangeCount) return;

      const range = selection.getRangeAt(0);

      const offset = getOffsetWithBreaks(
        elem,
        range.startContainer,
        range.startOffset,
      );

      // insert text — restore caret at offset + inserted length
      if (event.inputType === "insertText" && event.data) {
        event.preventDefault();

        const nextOffset = offset + event.data.length;

        updateBlock(id, (block) => ({
          content: insertText(block.content, offset, event.data!),
        }));

        requestAnimationFrame(() => {
          const freshElem = document.querySelector<HTMLElement>(
            `[data-id="${id}"]`,
          );
          if (!freshElem) return;
          setCaret(freshElem, nextOffset);
        });

        return;
      }

      // shift+enter — restore caret after the inserted \n
      if (event.inputType === "insertLineBreak") {
        event.preventDefault();

        updateBlock(id, (block) => ({
          content: insertText(block.content, offset, "\n"),
        }));

        requestAnimationFrame(() => {
          const freshElem = document.querySelector<HTMLElement>(
            `[data-id="${id}"]`,
          );
          if (!freshElem) return;

          // Conta os <br> para achar o nó correto após o break
          const nextOffset = offset + 1;
          setCaret(freshElem, nextOffset);
        });

        return;
      }

      // enter — new block, focus its start
      if (event.inputType === "insertParagraph") {
        event.preventDefault();

        const newBlock = addBlock({
          type: "p",
          content: [{ text: "" }],
        });

        requestAnimationFrame(() => {
          const newElem = document.querySelector<HTMLElement>(
            `[data-id="${newBlock.id}"]`,
          );
          if (!newElem) return;

          const sel = window.getSelection();
          if (!sel) return;

          const r = document.createRange();
          r.setStart(newElem, 0);
          r.collapse(true);

          sel.removeAllRanges();
          sel.addRange(r);

          setSelectedBlock(newBlock.id);
        });

        return;
      }

      // backspace/delete — apaga seleção se houver, senão apaga um char
      if (
        event.inputType === "deleteContentBackward" ||
        event.inputType === "deleteContentForward"
      ) {
        event.preventDefault();

        // seleção não colapsada — apaga o intervalo selecionado
        if (!range.collapsed) {
          const endOffset = getOffsetWithBreaks(
            elem,
            range.endContainer,
            range.endOffset,
          );

          updateBlock(id, (block) => ({
            content: deleteRange(block.content, offset, endOffset),
          }));

          requestAnimationFrame(() => {
            const freshElem = document.querySelector<HTMLElement>(
              `[data-id="${id}"]`,
            );
            if (!freshElem) return;
            setCaret(freshElem, offset);
          });

          return;
        }

        // bloco vazio — foca no bloco anterior antes de remover
        if ((elem.textContent ?? "") === "") {
          const currentIndex = blocks.findIndex((b) => b.id === id);
          const prevBlock = blocks[currentIndex - 1];

          removeBlock(id);

          if (prevBlock) {
            requestAnimationFrame(() => {
              const prevElem = document.querySelector<HTMLElement>(
                `[data-id="${prevBlock.id}"]`,
              );
              if (!prevElem) return;
              const len = prevElem.textContent?.length ?? 0;
              setCaret(prevElem, len);
              setSelectedBlock(prevBlock.id);
            });
          }

          return;
        }

        // backspace normal — apaga um char antes
        if (event.inputType === "deleteContentBackward") {
          const nextOffset = Math.max(0, offset - 1);

          updateBlock(id, (block) => ({
            content: deleteBackward(block.content, offset),
          }));

          requestAnimationFrame(() => {
            const freshElem = document.querySelector<HTMLElement>(
              `[data-id="${id}"]`,
            );
            if (!freshElem) return;
            setCaret(freshElem, nextOffset);
          });
        }

        return;
      }
    },
    [updateBlock, addBlock, removeBlock, setSelectedBlock, currentElement],
  );

  useEffect(() => {
    const elem = editorRef.current;
    if (!elem) return;

    elem.addEventListener("beforeinput", handleBeforeInput);
    return () => elem.removeEventListener("beforeinput", handleBeforeInput);
  }, [handleBeforeInput]);

  // quando o editor ficar sem blocos e um novo for criado automaticamente, foca nele
  useEffect(() => {
    if (blocks.length !== 1) return;
    const block = blocks[0];
    const totalText = block.content.reduce((acc, n) => acc + n.text, "");
    if (totalText !== "") return;

    requestAnimationFrame(() => {
      const newElem = document.querySelector<HTMLElement>(
        `[data-id="${block.id}"]`,
      );
      if (!newElem) return;
      setCaret(newElem, 0);
      setSelectedBlock(block.id);
    });
  }, [blocks]);

  return (
    <div className="w-full h-full">
      <div
        ref={editorRef}
        className="w-full h-full outline-none"
        contentEditable
        suppressContentEditableWarning
      >
        <EditorBuilder />
      </div>
      <BubbleMenu />
      <HandleMenu />
    </div>
  );
}
