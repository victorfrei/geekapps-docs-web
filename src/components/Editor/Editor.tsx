"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEditor } from "@/contexts/EditorManager";
import BubbleMenu from "./BubbleMenu";
import {
  deleteBackward,
  deleteRange,
  getOffsetWithBreaks,
  insertText,
  mergeNodes,
  setCaret,
} from "./Core/inline";
import { parsePastedHTML, parsePastedText } from "./Core/parsePaste";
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
    insertAfter,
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
              top: rect.bottom + 4,
              left: rect.left + 88,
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

        const newBlock = insertAfter(id, {
          type: "p",
          content: [{ text: "" }],
        });

        requestAnimationFrame(() => {
          const newElem = document.querySelector<HTMLElement>(
            `[data-id="${newBlock.id}"]`,
          );
          if (!newElem) return;
          setCaret(newElem, 0);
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

        // non-collapsed selection — delete range (single or multi-block)
        if (!range.collapsed) {
          const startBlockElem = (
            range.startContainer.nodeType === Node.ELEMENT_NODE
              ? (range.startContainer as Element)
              : range.startContainer.parentElement
          )?.closest<HTMLElement>("[data-id]");

          const endBlockElem = (
            range.endContainer.nodeType === Node.ELEMENT_NODE
              ? (range.endContainer as Element)
              : range.endContainer.parentElement
          )?.closest<HTMLElement>("[data-id]");

          if (!startBlockElem || !endBlockElem) return;

          const startOff = getOffsetWithBreaks(
            startBlockElem,
            range.startContainer,
            range.startOffset,
          );
          const endOff = getOffsetWithBreaks(
            endBlockElem,
            range.endContainer,
            range.endOffset,
          );
          const startId = startBlockElem.dataset.id;
          if (!startId) return;

          if (startBlockElem === endBlockElem) {
            // Same block
            updateBlock(startId, (block) => ({
              content: deleteRange(block.content, startOff, endOff),
            }));
            requestAnimationFrame(() => {
              const freshElem = document.querySelector<HTMLElement>(
                `[data-id="${startId}"]`,
              );
              if (!freshElem) return;
              setCaret(freshElem, startOff);
            });
            return;
          }

          // Multi-block: keep head of start block + tail of end block, remove in-between
          const endId = endBlockElem.dataset.id;
          if (!endId) return;
          const startBlock = blocks.find((b) => b.id === startId);
          const endBlock = blocks.find((b) => b.id === endId);
          const startIndex = blocks.findIndex((b) => b.id === startId);
          const endIndex = blocks.findIndex((b) => b.id === endId);
          if (!startBlock || !endBlock || startIndex === -1 || endIndex === -1)
            return;

          const head = deleteRange(
            startBlock.content,
            startOff,
            Number.MAX_SAFE_INTEGER,
          );
          const tail = deleteRange(endBlock.content, 0, endOff);
          const merged = mergeNodes([...head, ...tail]);

          updateBlock(startId, { content: merged });
          for (let i = startIndex + 1; i <= endIndex; i++) {
            removeBlock(blocks[i].id);
          }

          requestAnimationFrame(() => {
            const freshElem = document.querySelector<HTMLElement>(
              `[data-id="${startId}"]`,
            );
            if (!freshElem) return;
            setCaret(freshElem, startOff);
            setSelectedBlock(startId);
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

        // forward delete — delete char at caret position
        if (event.inputType === "deleteContentForward") {
          const block = blocks.find((b) => b.id === id);
          if (!block) return;
          const totalLen = block.content.reduce(
            (acc, n) => acc + n.text.length,
            0,
          );
          if (offset >= totalLen) return;

          updateBlock(id, (b) => ({
            content: deleteRange(b.content, offset, offset + 1),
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

        return;
      }
    },
    [
      currentElement,
      blocks,
      updateBlock,
      insertAfter,
      removeBlock,
      setSelectedBlock,
    ],
  );

  const handlePaste = useCallback(
    (event: ClipboardEvent) => {
      if (
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLInputElement
      )
        return;

      event.preventDefault();

      const elem = currentElement();
      const id = elem?.dataset.id;
      if (!id) return;

      const html = event.clipboardData?.getData("text/html") ?? "";
      const text = event.clipboardData?.getData("text/plain") ?? "";

      const pastedBlocks = html ? parsePastedHTML(html) : parsePastedText(text);
      if (pastedBlocks.length === 0) return;

      // If the current block is an empty paragraph, replace it with the first
      // pasted block; otherwise insert everything after the current block.
      const currentBlock = blocks.find((b) => b.id === id);
      const isEmptyP =
        currentBlock?.type === "p" &&
        currentBlock.content.every((n) => !n.text);

      let afterId = id;
      const [first, ...rest] = pastedBlocks;

      if (isEmptyP) {
        updateBlock(id, first);
      } else {
        const inserted = insertAfter(id, first);
        afterId = inserted.id;
      }

      let lastId = afterId;
      for (const blockData of rest) {
        const inserted = insertAfter(afterId, blockData);
        afterId = inserted.id;
        lastId = inserted.id;
      }

      const focusId = isEmptyP && pastedBlocks.length === 1 ? id : lastId;
      requestAnimationFrame(() => {
        const focusElem = document.querySelector<HTMLElement>(
          `[data-id="${focusId}"]`,
        );
        if (!focusElem) return;
        const len = focusElem.textContent?.length ?? 0;
        setCaret(focusElem, len);
        setSelectedBlock(focusId);
      });
    },
    [currentElement, blocks, updateBlock, insertAfter, setSelectedBlock],
  );

  useEffect(() => {
    const elem = editorRef.current;
    if (!elem) return;

    elem.addEventListener("beforeinput", handleBeforeInput);
    elem.addEventListener("paste", handlePaste);
    return () => {
      elem.removeEventListener("beforeinput", handleBeforeInput);
      elem.removeEventListener("paste", handlePaste);
    };
  }, [handleBeforeInput, handlePaste]);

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
