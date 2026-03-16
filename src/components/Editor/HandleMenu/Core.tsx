import { GripVertical, Plus } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useEditor } from "@/contexts/EditorManager";
import { setCaret } from "../Core/inline";
import { BlockMenu } from "./BlockMenu";

const DRAG_THRESHOLD = 5; // px movement to distinguish click from drag

type HandleState = {
  blockId: string;
  top: number;
  left: number;
  height: number;
};

type DragState = {
  fromId: string;
  startY: number;
  y: number;
};

type MenuState = {
  blockId: string;
  top: number;
  right: number; // viewport-right-based (CSS right property)
};

type Props = {
  onAskAi?: (blockId: string) => void;
};

export default function HandleMenu({ onAskAi }: Props) {
  const { blocks, moveBlock, insertAfter, setSelectedBlock } = useEditor();
  const [handle, setHandle] = useState<HandleState | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragging = useRef(false);
  // ref so scheduleHide/cancelHide stay stable (no deps) while still reading current menu state
  const menuOpenRef = useRef(false);

  useEffect(() => {
    menuOpenRef.current = menu !== null;
  }, [menu]);

  const scheduleHide = useCallback(() => {
    if (menuOpenRef.current) return;
    if (hideTimer.current) return;
    hideTimer.current = setTimeout(() => {
      setHandle(null);
      hideTimer.current = null;
    }, 150);
  }, []);

  const cancelHide = useCallback(() => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, []);

  // ── hover tracking ────────────────────────────────────────────────────────
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (dragging.current) return;
      if ((e.target as HTMLElement).closest("[data-handle-menu]")) return;
      if ((e.target as HTMLElement).closest("[data-block-menu]")) return;

      const blockElem = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-id]",
      );
      // Don't move the pill while the block menu is open
      if (menuOpenRef.current) return;

      if (!blockElem) {
        scheduleHide();
        return;
      }

      cancelHide();
      const rect = blockElem.getBoundingClientRect();
      setHandle({
        blockId: blockElem.dataset.id ?? "",
        top: rect.top,
        left: rect.left,
        height: rect.height,
      });
    };

    document.addEventListener("mousemove", onMouseMove);
    return () => document.removeEventListener("mousemove", onMouseMove);
  }, [scheduleHide, cancelHide]);

  // ── add block — inserts below the hovered block, mirrors Enter key behavior
  const onAddBlock = useCallback(
    (afterId: string) => {
      const newBlock = insertAfter(afterId, {
        type: "p",
        content: [{ text: "" }],
      });
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>(
          `[data-id="${newBlock.id}"]`,
        );
        if (!el) return;
        const sel = window.getSelection();
        if (!sel) return;
        const r = document.createRange();
        r.setStart(el, 0);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
        setCaret(el, 0);
        setSelectedBlock(newBlock.id);
      });
    },
    [insertAfter, setSelectedBlock],
  );

  // ── drag / click via pointer events ──────────────────────────────────────
  const onHandlePointerDown = (e: React.PointerEvent, blockId: string) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragging.current = true;
    setDrag({ fromId: blockId, startY: e.clientY, y: e.clientY });
    setDropIndex(computeDropIndex(e.clientY));
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    setDrag((d) => d && { ...d, y: e.clientY });
    setDropIndex(computeDropIndex(e.clientY));
  };

  const onPointerUp = (_e: React.PointerEvent) => {
    if (!drag) {
      setDrag(null);
      setDropIndex(null);
      dragging.current = false;
      return;
    }

    const didDrag = Math.abs(drag.y - drag.startY) > DRAG_THRESHOLD;

    if (!didDrag) {
      // Treat as click → open block context menu
      const el = document.querySelector<HTMLElement>(
        `[data-id="${drag.fromId}"]`,
      );
      const rect = el?.getBoundingClientRect();
      setMenu({
        blockId: drag.fromId,
        top: rect ? rect.top : drag.startY,
        // right: distance from viewport right so menu appears to the left of the handle
        right: rect ? window.innerWidth - rect.left + 8 : 200,
      });
      setDrag(null);
      setDropIndex(null);
      dragging.current = false;
      return;
    }

    if (dropIndex === null) {
      setDrag(null);
      setDropIndex(null);
      dragging.current = false;
      return;
    }

    const fromIdx = blocks.findIndex((b) => b.id === drag.fromId);
    let targetIdx = dropIndex;
    if (targetIdx > fromIdx) targetIdx -= 1;
    targetIdx = Math.max(0, Math.min(blocks.length - 1, targetIdx));

    const toId = blocks[targetIdx]?.id;
    if (toId && toId !== drag.fromId) {
      moveBlock(drag.fromId, toId);
    }

    setDrag(null);
    setDropIndex(null);
    dragging.current = false;
  };

  const computeDropIndex = (clientY: number): number => {
    const elems = Array.from(
      document.querySelectorAll<HTMLElement>("[data-id]"),
    );
    for (let i = 0; i < elems.length; i++) {
      const rect = elems[i].getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) return i;
    }
    return elems.length;
  };

  // ── drop indicator position ───────────────────────────────────────────────
  const getIndicatorTop = (): number | null => {
    if (dropIndex === null) return null;
    const elems = Array.from(
      document.querySelectorAll<HTMLElement>("[data-id]"),
    );
    if (elems.length === 0) return null;
    if (dropIndex === 0) return elems[0].getBoundingClientRect().top - 2;
    if (dropIndex >= elems.length) {
      return elems[elems.length - 1].getBoundingClientRect().bottom + 2;
    }
    const above = elems[dropIndex - 1].getBoundingClientRect();
    const below = elems[dropIndex].getBoundingClientRect();
    return (above.bottom + below.top) / 2;
  };

  const getIndicatorLeft = (): { left: number; right: number } => {
    const elems = document.querySelectorAll<HTMLElement>("[data-id]");
    const first = elems[0]?.getBoundingClientRect();
    if (!first) return { left: 0, right: 0 };
    return { left: first.left, right: window.innerWidth - first.right };
  };

  // ── render ────────────────────────────────────────────────────────────────
  if (!handle && !drag && !menu) return null;

  const indicatorTop = drag ? getIndicatorTop() : null;
  const { left: indLeft, right: indRight } = getIndicatorLeft();

  // handle stays set while menu is open (onMouseMove returns early), so pill stays put
  const pillHandle = handle;

  return (
    <>
      {/* Handle pill */}
      {pillHandle && !drag && (
        <div
          role="toolbar"
          aria-label="Block actions"
          data-handle-menu
          onMouseEnter={cancelHide}
          onMouseLeave={scheduleHide}
          style={{
            top: pillHandle.top + pillHandle.height / 2,
            left: pillHandle.left + 60,
            transition: "top 120ms ease, left 120ms ease",
          }}
          className="fixed -translate-x-full -translate-y-1/2 flex items-center gap-0.5 px-1 py-0.5 bg-transparent select-none"
        >
          {/* Add block — same as Enter */}
          <button
            type="button"
            className="flex items-center justify-center w-7 h-7 rounded-lg cursor-pointer text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onAddBlock(pillHandle.blockId)}
          >
            <Plus size={14} />
          </button>

          {/* Drag handle — click opens block menu, drag reorders */}
          <button
            type="button"
            className={`flex items-center justify-center w-7 h-7 rounded-lg cursor-grab text-muted-foreground hover:bg-muted hover:text-foreground transition-colors ${
              menu?.blockId === pillHandle.blockId
                ? "bg-muted text-foreground"
                : ""
            }`}
            tabIndex={-1}
            onPointerDown={(e) => onHandlePointerDown(e, pillHandle.blockId)}
          >
            <GripVertical size={14} />
          </button>
        </div>
      )}

      {/* Block context menu */}
      {menu && (
        <BlockMenu
          blockId={menu.blockId}
          top={menu.top}
          right={menu.right}
          onClose={() => {
            setMenu(null);
            setHandle(null);
          }}
          onAskAi={onAskAi ? () => onAskAi(menu.blockId) : undefined}
        />
      )}

      {/* Drag overlay — captures pointer events during drag */}
      {drag && (
        <div
          role="presentation"
          aria-hidden="true"
          className="fixed inset-0 z-50 cursor-grabbing"
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        />
      )}

      {/* Drop indicator line */}
      {drag && indicatorTop !== null && (
        <div
          className="fixed z-50 h-0.5 bg-blue-500 rounded pointer-events-none"
          style={{ top: indicatorTop, left: indLeft, right: indRight }}
        />
      )}
    </>
  );
}
