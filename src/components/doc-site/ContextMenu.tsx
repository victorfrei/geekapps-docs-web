"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface ContextMenuItem {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  separator?: boolean; // renders a divider ABOVE this item
}

/**
 * ContextMenu — portal-rendered right-click menu.
 *
 * Renders into document.body so it is never clipped by overflow:hidden containers.
 * Closes on outside click or Escape.
 * Clamps position to viewport bounds.
 */
export function ContextMenu({
  x,
  y,
  items,
  onClose,
}: {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const W = window.innerWidth;
  const H = window.innerHeight;
  const menuW = 188;
  const menuH = items.length * 34 + 8;
  const left = Math.min(x, W - menuW - 8);
  const top = Math.min(y, H - menuH - 8);

  return createPortal(
    <div
      ref={ref}
      style={{ left, top }}
      className="fixed z-[9999] min-w-[188px] rounded-xl border border-white/10 bg-[#1c1c1e] py-1.5 shadow-2xl"
    >
      {items.map((item, i) => (
        <div key={i}>
          {item.separator && (
            <div className="my-1 border-t border-white/[0.07]" />
          )}
          <button
            type="button"
            onClick={() => {
              item.onClick();
              onClose();
            }}
            className={`flex w-full items-center gap-2.5 px-3 py-[7px] text-sm transition-colors ${
              item.danger
                ? "text-red-400 hover:bg-red-500/10"
                : "text-white/65 hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            {item.icon && (
              <span className="flex size-3.5 shrink-0 items-center justify-center">
                {item.icon}
              </span>
            )}
            {item.label}
          </button>
        </div>
      ))}
    </div>,
    document.body,
  );
}

/**
 * useContextMenu — state hook for ContextMenu.
 *
 * Usage:
 *   const { menuState, openMenu, closeMenu } = useContextMenu();
 *
 *   <div onContextMenu={(e) => openMenu(e, items)}>...</div>
 *   {menuState && <ContextMenu {...menuState} onClose={closeMenu} />}
 */
export function useContextMenu() {
  const [menuState, setMenuState] = useState<{
    x: number;
    y: number;
    items: ContextMenuItem[];
  } | null>(null);

  function openMenu(e: React.MouseEvent, items: ContextMenuItem[]) {
    e.preventDefault();
    e.stopPropagation();
    setMenuState({ x: e.clientX, y: e.clientY, items });
  }

  function closeMenu() {
    setMenuState(null);
  }

  return { menuState, openMenu, closeMenu };
}
