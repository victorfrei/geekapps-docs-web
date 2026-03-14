"use client";

import { useEditor } from "@/contexts/EditorManager";
import { GripVertical, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type HandleState = {
  blockId: string;
  top: number;  // viewport-relative (for fixed positioning)
  left: number;
  height: number;
};

type DragState = {
  fromId: string;
  // current pointer Y (viewport)
  y: number;
};

type Props = {
  // no longer needed externally — drag is self-contained
};

export default function HandleMenu(_props: Props) {
  const { blocks, moveBlock } = useEditor();
  const [handle, setHandle] = useState<HandleState | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  // index between blocks where the drop indicator should appear (0 = before first)
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragging = useRef(false);

  // ── hover tracking ────────────────────────────────────────────────────────
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      // While dragging, pointer events drive everything
      if (dragging.current) return;
      if ((e.target as HTMLElement).closest("[data-handle-menu]")) return;

      const blockElem = (e.target as HTMLElement).closest<HTMLElement>("[data-id]");
      if (!blockElem) {
        scheduleHide();
        return;
      }

      cancelHide();
      const rect = blockElem.getBoundingClientRect();
      setHandle({
        blockId: blockElem.dataset.id!,
        top: rect.top,         // viewport y (fixed)
        left: rect.left,
        height: rect.height,
      });
    };

    document.addEventListener("mousemove", onMouseMove);
    return () => document.removeEventListener("mousemove", onMouseMove);
  }, []);

  const scheduleHide = () => {
    if (hideTimer.current) return;
    hideTimer.current = setTimeout(() => {
      setHandle(null);
      hideTimer.current = null;
    }, 150);
  };

  const cancelHide = () => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  };

  // ── drag via pointer events ───────────────────────────────────────────────
  const onHandlePointerDown = (e: React.PointerEvent, blockId: string) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragging.current = true;
    setDrag({ fromId: blockId, y: e.clientY });
    setDropIndex(computeDropIndex(e.clientY));
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    setDrag((d) => d && { ...d, y: e.clientY });
    setDropIndex(computeDropIndex(e.clientY));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag || dropIndex === null) {
      setDrag(null);
      setDropIndex(null);
      dragging.current = false;
      return;
    }

    const fromIdx = blocks.findIndex((b) => b.id === drag.fromId);
    // dropIndex is the target position in the original list
    // We need to find the block at the slot nearest to dropIndex, skipping self
    let targetIdx = dropIndex;
    if (targetIdx > fromIdx) targetIdx -= 1; // account for removal
    targetIdx = Math.max(0, Math.min(blocks.length - 1, targetIdx));

    const toId = blocks[targetIdx]?.id;
    if (toId && toId !== drag.fromId) {
      moveBlock(drag.fromId, toId);
    }

    setDrag(null);
    setDropIndex(null);
    dragging.current = false;
  };

  // Returns the gap index (0 = before block 0, n = after block n-1)
  // based on the midpoint of each [data-id] block rect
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
    if (dropIndex === 0) {
      return elems[0].getBoundingClientRect().top - 2;
    }
    if (dropIndex >= elems.length) {
      const last = elems[elems.length - 1].getBoundingClientRect();
      return last.bottom + 2;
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
  if (!handle && !drag) return null;

  const indicatorTop = drag ? getIndicatorTop() : null;
  const { left: indLeft, right: indRight } = getIndicatorLeft();

  return (
    <>
      {/* The handle pill */}
      {handle && !drag && (
        <div
          data-handle-menu
          onMouseEnter={cancelHide}
          onMouseLeave={scheduleHide}
          style={{
            top: handle.top + handle.height / 2,
            left: handle.left,
          }}
          className="fixed z-40 -translate-x-full -translate-y-1/2 flex items-center gap-0.5 px-1 py-0.5 rounded-full shadow-lg bg-background border border-border select-none"
        >
          {/* Add block — to be implemented */}
          <button
            type="button"
            className="flex items-center justify-center w-7 h-7 rounded-lg cursor-pointer text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
          >
            <Plus size={14} />
          </button>

          {/* Drag handle */}
          <button
            type="button"
            className="flex items-center justify-center w-7 h-7 rounded-lg cursor-grab text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            tabIndex={-1}
            onPointerDown={(e) => onHandlePointerDown(e, handle.blockId)}
          >
            <GripVertical size={14} />
          </button>
        </div>
      )}

      {/* Drag overlay — captures pointer events during drag */}
      {drag && (
        <div
          className="fixed inset-0 z-50 cursor-grabbing"
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        />
      )}

      {/* Drop indicator line */}
      {drag && indicatorTop !== null && (
        <div
          className="fixed z-50 h-0.5 bg-blue-500 rounded pointer-events-none"
          style={{
            top: indicatorTop,
            left: indLeft,
            right: indRight,
          }}
        />
      )}
    </>
  );
}
