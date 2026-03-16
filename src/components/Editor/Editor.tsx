"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEditor } from "@/contexts/EditorManager";
import BubbleMenu from "./BubbleMenu";
import {
  deleteBackward,
  deleteRange,
  getOffsetWithBreaks,
  insertText,
  setCaret,
} from "./Core/inline";
import EditorBuilder from "./EditorBuilder";
import HandleMenu from "./HandleMenu";
import { AiMenu } from "./HandleMenu/AiMenu";
import SlashMenu from "./SlashMenu";

type OverlayState = {
  blockId: string;
  top: number;
  left: number;
} | null;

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

  const [slashMenu, setSlashMenu] = useState<OverlayState>(null);
  const [aiMenu, setAiMenu] = useState<OverlayState>(null);

  const currentElement = useCallback(() => {
    const selection = window.getSelection();
    if (!selection?.anchorNode) return;

    const node = selection.anchorNode;
    const element =
      node.nodeType === Node.TEXT_NODE
        ? node.parentElement
        : (node as HTMLElement);

    return element?.closest<HTMLElement>("[data-id]");
  }, []);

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
  }, [currentElement, setSelectedBlock, setSelectionRect]);

  const openAiMenu = useCallback((blockId: string) => {
    const el = document.querySelector<HTMLElement>(`[data-id="${blockId}"]`);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setAiMenu({ blockId, top: rect.bottom + 8, left: rect.left });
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

        // Detect "/" on empty block → open slash menu
        if (event.data === "/") {
          const block = blocks.find((b) => b.id === id);
          const isEmpty =
            !block?.content[0]?.text ||
            block.content.every((n) => n.text === "");
          if (isEmpty) {
            const rect = elem.getBoundingClientRect();
            setSlashMenu({
              blockId: id,
              top: rect.bottom + 8,
              left: rect.left,
            });
            return;
          }
        }

        const data = event.data;
        const nextOffset = offset + data.length;

        updateBlock(id, (block) => ({
          content: insertText(block.content, offset, data),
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
          setCaret(freshElem, offset + 1);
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

      // backspace/delete
      if (
        event.inputType === "deleteContentBackward" ||
        event.inputType === "deleteContentForward"
      ) {
        event.preventDefault();

        // non-collapsed selection — delete range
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

        // empty block — focus previous before removing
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

        // normal backspace — delete one char before caret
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
    [
      currentElement,
      blocks,
      updateBlock,
      addBlock,
      removeBlock,
      setSelectedBlock,
    ],
  );

  useEffect(() => {
    const elem = editorRef.current;
    if (!elem) return;

    elem.addEventListener("beforeinput", handleBeforeInput);
    return () => elem.removeEventListener("beforeinput", handleBeforeInput);
  }, [handleBeforeInput]);

  // When editor has exactly one fresh empty block, focus it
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
  }, [blocks, setSelectedBlock]);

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
      <HandleMenu onAskAi={openAiMenu} />
      {slashMenu && (
        <SlashMenu
          blockId={slashMenu.blockId}
          top={slashMenu.top}
          left={slashMenu.left}
          onClose={() => setSlashMenu(null)}
          onAiAction={(blockId, aiAction) => {
            setSlashMenu(null);
            if (aiAction === "ask") {
              openAiMenu(blockId);
            } else {
              openAiMenu(blockId);
            }
          }}
        />
      )}
      {aiMenu && (
        <AiMenu
          blockId={aiMenu.blockId}
          top={aiMenu.top}
          left={aiMenu.left}
          onClose={() => setAiMenu(null)}
        />
      )}
    </div>
  );
}
