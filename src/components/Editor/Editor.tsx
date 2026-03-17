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

      // ── Detect list context ──────────────────────────────────────
      const block = blocks.find((b) => b.id === id);
      const isList =
        block?.type === "bullet-list" || block?.type === "numbered-list";

      let offsetRoot: HTMLElement = elem;
      let itemIndex = 0;

      if (isList) {
        const anchorNode =
          range.startContainer.nodeType === Node.TEXT_NODE
            ? range.startContainer.parentElement
            : (range.startContainer as Element);
        const itemEl = anchorNode?.closest<HTMLElement>("[data-item-index]");
        if (!itemEl) return;
        offsetRoot = itemEl;
        itemIndex = parseInt(itemEl.dataset.itemIndex ?? "0", 10);
      }

      const offset = getOffsetWithBreaks(
        offsetRoot,
        range.startContainer,
        range.startOffset,
      );

      // Helper: focus caret after DOM update
      const setCaretInList = (idx: number, off: number) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const itemEl = document.querySelector<HTMLElement>(
              `[data-id="${id}"] [data-item-index="${idx}"]`,
            );
            if (!itemEl) return;
            editorRef.current?.focus();
            setCaret(itemEl, off);
            setSelectedBlock(id);
          });
        });
      };

      // ── insertText ───────────────────────────────────────────────
      if (event.inputType === "insertText" && event.data) {
        event.preventDefault();

        // "/" on empty non-list block → slash menu
        if (!isList && event.data === "/") {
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

        if (isList) {
          updateBlock(id, (b) => ({
            items: (b.items ?? []).map((item, i) =>
              i === itemIndex ? insertText(item, offset, data) : item,
            ),
          }));
          setCaretInList(itemIndex, nextOffset);
        } else {
          updateBlock(id, (b) => ({
            content: insertText(b.content, offset, data),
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

      // ── insertLineBreak (shift+enter) ────────────────────────────
      if (event.inputType === "insertLineBreak") {
        event.preventDefault();

        if (isList) {
          updateBlock(id, (b) => ({
            items: (b.items ?? []).map((item, i) =>
              i === itemIndex ? insertText(item, offset, "\n") : item,
            ),
          }));
          setCaretInList(itemIndex, offset + 1);
        } else {
          updateBlock(id, (b) => ({
            content: insertText(b.content, offset, "\n"),
          }));
          requestAnimationFrame(() => {
            const freshElem = document.querySelector<HTMLElement>(
              `[data-id="${id}"]`,
            );
            if (!freshElem) return;
            setCaret(freshElem, offset + 1);
          });
        }

        return;
      }

      // ── insertParagraph (enter) ──────────────────────────────────
      if (event.inputType === "insertParagraph") {
        event.preventDefault();

        if (isList) {
          const currentItems = block?.items ?? [];
          const isEmpty =
            currentItems[itemIndex]?.every((n) => !n.text) ?? true;

          // Empty last item → exit list (convert to paragraph below)
          if (isEmpty && itemIndex === currentItems.length - 1) {
            if (currentItems.length === 1) {
              // Only item: convert whole block to paragraph
              updateBlock(id, { type: "p", content: [{ text: "" }] });
              requestAnimationFrame(() => {
                const freshElem = document.querySelector<HTMLElement>(
                  `[data-id="${id}"]`,
                );
                if (!freshElem) return;
                setCaret(freshElem, 0);
                setSelectedBlock(id);
              });
            } else {
              // Remove last empty item, add p block after
              updateBlock(id, (b) => ({
                items: (b.items ?? []).slice(0, itemIndex),
              }));
              const newBlock = insertAfter(id, {
                type: "p",
                content: [{ text: "" }],
              });
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  const newElem = document.querySelector<HTMLElement>(
                    `[data-id="${newBlock.id}"]`,
                  );
                  if (!newElem) return;
                  editorRef.current?.focus();
                  setCaret(newElem, 0);
                  setSelectedBlock(newBlock.id);
                });
              });
            }
            return;
          }

          // Insert new empty item after current
          const newItemIdx = itemIndex + 1;
          updateBlock(id, (b) => ({
            items: [
              ...(b.items ?? []).slice(0, newItemIdx),
              [{ text: "" }],
              ...(b.items ?? []).slice(newItemIdx),
            ],
          }));
          setCaretInList(newItemIdx, 0);
          return;
        }

        // Non-list: insert paragraph after
        const newBlock = insertAfter(id, {
          type: "p",
          content: [{ text: "" }],
        });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const newElem = document.querySelector<HTMLElement>(
              `[data-id="${newBlock.id}"]`,
            );
            if (!newElem) return;
            editorRef.current?.focus();
            setCaret(newElem, 0);
            setSelectedBlock(newBlock.id);
          });
        });

        return;
      }

      // ── deleteContentBackward / deleteContentForward ─────────────
      if (
        event.inputType === "deleteContentBackward" ||
        event.inputType === "deleteContentForward"
      ) {
        event.preventDefault();

        // Non-collapsed selection
        if (!range.collapsed) {
          if (isList) {
            const endAnchorNode =
              range.endContainer.nodeType === Node.TEXT_NODE
                ? range.endContainer.parentElement
                : (range.endContainer as Element);
            const endItemEl =
              endAnchorNode?.closest<HTMLElement>("[data-item-index]");
            const endItemIndex = endItemEl
              ? parseInt(endItemEl.dataset.itemIndex ?? "0", 10)
              : itemIndex;
            const endOff = getOffsetWithBreaks(
              endItemEl ?? offsetRoot,
              range.endContainer,
              range.endOffset,
            );

            if (endItemIndex === itemIndex) {
              // Same item
              updateBlock(id, (b) => ({
                items: (b.items ?? []).map((item, i) =>
                  i === itemIndex ? deleteRange(item, offset, endOff) : item,
                ),
              }));
              setCaretInList(itemIndex, offset);
            } else {
              // Cross-item: merge head of start + tail of end, remove in-between
              updateBlock(id, (b) => {
                const bItems = b.items ?? [];
                const head = deleteRange(
                  bItems[itemIndex],
                  offset,
                  Number.MAX_SAFE_INTEGER,
                );
                const tail = deleteRange(bItems[endItemIndex], 0, endOff);
                const merged = mergeNodes([...head, ...tail]);
                return {
                  items: [
                    ...bItems.slice(0, itemIndex),
                    merged,
                    ...bItems.slice(endItemIndex + 1),
                  ],
                };
              });
              setCaretInList(itemIndex, offset);
            }
            return;
          }

          // Non-list: existing multi-block delete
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
            updateBlock(startId, (b) => ({
              content: deleteRange(b.content, startOff, endOff),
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

        // ── Collapsed selection ──────────────────────────────────
        if (isList) {
          const currentItems = block?.items ?? [];

          if (event.inputType === "deleteContentBackward") {
            if (offset === 0) {
              if (itemIndex === 0) {
                // Start of first item: convert list to p (keep first item content)
                const firstContent = currentItems[0];
                if (currentItems.length === 1) {
                  updateBlock(id, {
                    type: "p",
                    content: firstContent,
                  });
                } else {
                  // First item → p, rest stay as list
                  updateBlock(id, (b) => ({
                    items: (b.items ?? []).slice(1),
                  }));
                  insertAfter(id, {
                    type: "p",
                    content: firstContent,
                  });
                  // Focus the first item of the updated list
                  requestAnimationFrame(() => {
                    const itemEl = document.querySelector<HTMLElement>(
                      `[data-id="${id}"] [data-item-index="0"]`,
                    );
                    if (!itemEl) return;
                    setCaret(itemEl, 0);
                    setSelectedBlock(id);
                  });
                  return;
                }
                requestAnimationFrame(() => {
                  const freshElem = document.querySelector<HTMLElement>(
                    `[data-id="${id}"]`,
                  );
                  if (!freshElem) return;
                  setCaret(freshElem, 0);
                  setSelectedBlock(id);
                });
              } else {
                // Merge into previous item
                const prevItem = currentItems[itemIndex - 1];
                const prevLen = prevItem.reduce(
                  (acc, n) => acc + n.text.length,
                  0,
                );
                const targetIdx = itemIndex - 1;
                updateBlock(id, (b) => {
                  const bItems = b.items ?? [];
                  return {
                    items: bItems
                      .map((item, i) =>
                        i === targetIdx
                          ? mergeNodes([...item, ...bItems[itemIndex]])
                          : item,
                      )
                      .filter((_, i) => i !== itemIndex),
                  };
                });
                setCaretInList(targetIdx, prevLen);
              }
              return;
            }

            // Normal backward delete
            const nextOffset = Math.max(0, offset - 1);
            updateBlock(id, (b) => ({
              items: (b.items ?? []).map((item, i) =>
                i === itemIndex ? deleteBackward(item, offset) : item,
              ),
            }));
            setCaretInList(itemIndex, nextOffset);
            return;
          }

          if (event.inputType === "deleteContentForward") {
            const itemLen =
              currentItems[itemIndex]?.reduce(
                (acc, n) => acc + n.text.length,
                0,
              ) ?? 0;
            if (offset >= itemLen) {
              // At end of item: merge with next item
              if (itemIndex < currentItems.length - 1) {
                updateBlock(id, (b) => {
                  const bItems = b.items ?? [];
                  return {
                    items: bItems
                      .map((item, i) =>
                        i === itemIndex
                          ? mergeNodes([...item, ...bItems[itemIndex + 1]])
                          : item,
                      )
                      .filter((_, i) => i !== itemIndex + 1),
                  };
                });
                setCaretInList(itemIndex, offset);
              }
              return;
            }
            updateBlock(id, (b) => ({
              items: (b.items ?? []).map((item, i) =>
                i === itemIndex ? deleteRange(item, offset, offset + 1) : item,
              ),
            }));
            setCaretInList(itemIndex, offset);
            return;
          }

          return;
        }

        // ── Non-list collapsed delete ────────────────────────────
        // Empty block: convert list→p or focus previous then remove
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

        // Normal backspace
        if (event.inputType === "deleteContentBackward") {
          const nextOffset = Math.max(0, offset - 1);

          updateBlock(id, (b) => ({
            content: deleteBackward(b.content, offset),
          }));

          requestAnimationFrame(() => {
            const freshElem = document.querySelector<HTMLElement>(
              `[data-id="${id}"]`,
            );
            if (!freshElem) return;
            setCaret(freshElem, nextOffset);
          });
        }

        // Forward delete
        if (event.inputType === "deleteContentForward") {
          const totalLen =
            block?.content.reduce((acc, n) => acc + n.text.length, 0) ?? 0;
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

    const handleClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest<HTMLAnchorElement>(
        "a[href]",
      );
      if (!anchor) return;
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        window.open(anchor.href, "_blank", "noopener,noreferrer");
      }
    };

    elem.addEventListener("beforeinput", handleBeforeInput);
    elem.addEventListener("paste", handlePaste);
    elem.addEventListener("click", handleClick);
    return () => {
      elem.removeEventListener("beforeinput", handleBeforeInput);
      elem.removeEventListener("paste", handlePaste);
      elem.removeEventListener("click", handleClick);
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
