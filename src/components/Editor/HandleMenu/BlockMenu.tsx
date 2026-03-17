"use client";

import {
  ChevronRight,
  Clipboard,
  Copy,
  Link2,
  Palette,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useEditor } from "@/contexts/EditorManager";
import { ColorPanel } from "./ColorPanel";
import { TurnIntoPanel } from "./TurnIntoPanel";

const BLOCK_LABELS: Record<string, string> = {
  p: "Text",
  h1: "Heading 1",
  h2: "Heading 2",
  h3: "Heading 3",
  h4: "Heading 4",
  quote: "Quote",
  code: "Code",
  link: "Link",
  "bullet-list": "Bullet List",
  "numbered-list": "Numbered List",
};

type SubPanel = "color" | "turn-into" | null;

type Props = {
  blockId: string;
  top: number;
  anchorLeft: number;
  anchorRight: number;
  onClose: () => void;
  onAskAi?: () => void;
};

export function BlockMenu({
  blockId,
  top,
  anchorLeft,
  anchorRight,
  onClose,
  onAskAi,
}: Props) {
  const { blocks, removeBlock, insertAfter } = useEditor();
  const block = blocks.find((b) => b.id === blockId);
  const label = BLOCK_LABELS[block?.type ?? "p"] ?? "Block";
  const menuRef = useRef<HTMLDivElement>(null);
  const [subPanel, setSubPanel] = useState<SubPanel>(null);
  // pos: fixed position + which side sub-panels open towards
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    subLeft?: number;
    subRight?: number;
  }>(() => ({
    top,
    left: anchorLeft - 232,
    subRight: window.innerWidth - anchorLeft + 4,
  }));

  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const clampedTop = Math.max(8, Math.min(top, vh - h - 8));
    // Prefer left of anchor; flip right if not enough space
    const leftOfAnchor = anchorLeft - w - 8;
    const rightOfAnchor = anchorRight + 8;
    const fitsLeft = leftOfAnchor >= 8;
    const menuLeft = fitsLeft
      ? leftOfAnchor
      : Math.min(rightOfAnchor, vw - w - 8);
    // Sub-panels open on the opposite side of the menu
    if (fitsLeft) {
      // Menu is left of anchor → sub-panels go further left (CSS right)
      setPos({ top: clampedTop, left: menuLeft, subRight: vw - menuLeft + 4 });
    } else {
      // Menu is right of anchor → sub-panels go further right (CSS left)
      setPos({ top: clampedTop, left: menuLeft, subLeft: menuLeft + w + 4 });
    }
  }, [top, anchorLeft, anchorRight]);

  // Blue highlight on the target block element
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(`[data-id="${blockId}"]`);
    if (!el) return;
    el.style.backgroundColor = "rgba(99, 102, 241, 0.12)";
    el.style.borderRadius = "8px";
    return () => {
      el.style.backgroundColor = "";
      el.style.borderRadius = "";
    };
  }, [blockId]);

  // Close on outside click
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-block-menu]")) {
        setSubPanel(null);
        onClose();
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [onClose]);

  const handleDuplicate = () => {
    if (!block) return;
    const idx = blocks.findIndex((b) => b.id === blockId);
    const afterId = blocks[idx]?.id ?? blockId;
    insertAfter(afterId, {
      type: block.type,
      content: block.content,
      items: block.items,
      href: block.href,
      language: block.language,
    });
    onClose();
  };

  const handleCopyText = () => {
    const text =
      block?.type === "bullet-list" || block?.type === "numbered-list"
        ? (block.items ?? [block.content])
            .map((item) => item.map((n) => n.text).join(""))
            .join("\n")
        : (block?.content.map((n) => n.text).join("") ?? "");
    navigator.clipboard.writeText(text);
    onClose();
  };

  const handleCopyAnchor = () => {
    const url = `${window.location.href.split("#")[0]}#${blockId}`;
    navigator.clipboard.writeText(url);
    onClose();
  };

  const handleDelete = () => {
    removeBlock(blockId);
    onClose();
  };

  return (
    <>
      <div
        ref={menuRef}
        role="menu"
        data-block-menu
        style={{ top: pos.top, left: pos.left }}
        className="fixed z-50 w-56 bg-popover border border-border rounded-xl shadow-xl p-1 text-sm"
      >
        <div className="px-2.5 py-1.5 text-xs font-semibold text-foreground/40 select-none">
          {label}
        </div>
        <div className="h-px bg-border my-1" />
        <Item
          icon={<Palette size={14} />}
          label="Color"
          hasSubmenu
          active={subPanel === "color"}
          onClick={() => setSubPanel((p) => (p === "color" ? null : "color"))}
        />
        <Item
          icon={<RefreshCw size={14} />}
          label="Turn Into"
          hasSubmenu
          active={subPanel === "turn-into"}
          onClick={() =>
            setSubPanel((p) => (p === "turn-into" ? null : "turn-into"))
          }
        />
        <div className="h-px bg-border my-1" />
        <Item
          icon={<Copy size={14} />}
          label="Duplicate"
          shortcut="ModD"
          onClick={handleDuplicate}
        />
        <Item
          icon={<Clipboard size={14} />}
          label="Copy to clipboard"
          shortcut="ModC"
          onClick={handleCopyText}
        />
        <Item
          icon={<Link2 size={14} />}
          label="Copy anchor link"
          shortcut="ModCtrlL"
          onClick={handleCopyAnchor}
        />
        <div className="h-px bg-border my-1" />
        <Item
          icon={<Sparkles size={14} />}
          label="Ask AI"
          shortcut="ModJ"
          onClick={() => {
            onClose();
            onAskAi?.();
          }}
        />
        <div className="h-px bg-border my-1" />
        <Item
          icon={<Trash2 size={14} />}
          label="Delete"
          shortcut="Del"
          onClick={handleDelete}
          danger
        />
      </div>

      {subPanel === "color" && (
        <ColorPanel
          blockId={blockId}
          subLeft={pos.subLeft}
          subRight={pos.subRight}
          top={pos.top}
          onClose={() => setSubPanel(null)}
        />
      )}

      {subPanel === "turn-into" && (
        <TurnIntoPanel
          blockId={blockId}
          subLeft={pos.subLeft}
          subRight={pos.subRight}
          top={pos.top}
          onClose={() => {
            setSubPanel(null);
            onClose();
          }}
        />
      )}
    </>
  );
}

function Item({
  icon,
  label,
  shortcut,
  hasSubmenu,
  active,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  hasSubmenu?: boolean;
  active?: boolean;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors font-[inherit] ${
        danger
          ? "text-red-400 hover:bg-red-500/10 hover:text-red-300"
          : active
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {icon}
      <span className="flex-1 text-left">{label}</span>
      {shortcut && (
        <kbd className="text-[10px] opacity-40 font-sans">{shortcut}</kbd>
      )}
      {hasSubmenu && <ChevronRight size={12} className="opacity-40" />}
    </button>
  );
}
