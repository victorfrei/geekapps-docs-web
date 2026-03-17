"use client";

import {
  AlignLeft,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  List,
  ListOrdered,
  Quote,
  Sparkles,
  Text,
  Wand2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { type BlockType, useEditor } from "@/contexts/EditorManager";

type Command = {
  label: string;
  icon: React.ReactNode;
  category: "ai" | "style";
  action: "block" | "ai";
  blockType?: BlockType;
  aiAction?: string;
};

const COMMANDS: Command[] = [
  {
    label: "Continue Writing",
    icon: <Wand2 size={14} />,
    category: "ai",
    action: "ai",
    aiAction: "continue",
  },
  {
    label: "Ask AI",
    icon: <Sparkles size={14} />,
    category: "ai",
    action: "ai",
    aiAction: "ask",
  },
  {
    label: "Summary",
    icon: <AlignLeft size={14} />,
    category: "ai",
    action: "ai",
    aiAction: "summarize",
  },
  {
    label: "Text",
    icon: <Text size={14} />,
    category: "style",
    action: "block",
    blockType: "p",
  },
  {
    label: "Heading 1",
    icon: <Heading1 size={14} />,
    category: "style",
    action: "block",
    blockType: "h1",
  },
  {
    label: "Heading 2",
    icon: <Heading2 size={14} />,
    category: "style",
    action: "block",
    blockType: "h2",
  },
  {
    label: "Heading 3",
    icon: <Heading3 size={14} />,
    category: "style",
    action: "block",
    blockType: "h3",
  },
  {
    label: "Heading 4",
    icon: <Heading4 size={14} />,
    category: "style",
    action: "block",
    blockType: "h4",
  },
  {
    label: "Bullet List",
    icon: <List size={14} />,
    category: "style",
    action: "block",
    blockType: "bullet-list",
  },
  {
    label: "Numbered List",
    icon: <ListOrdered size={14} />,
    category: "style",
    action: "block",
    blockType: "numbered-list",
  },
  {
    label: "Blockquote",
    icon: <Quote size={14} />,
    category: "style",
    action: "block",
    blockType: "quote",
  },
  {
    label: "Code Block",
    icon: <Code2 size={14} />,
    category: "style",
    action: "block",
    blockType: "code",
  },
];

type Props = {
  blockId: string;
  top: number;
  left: number;
  onClose: () => void;
  onAiAction: (blockId: string, aiAction: string) => void;
};

export default function SlashMenu({
  blockId,
  top,
  left,
  onClose,
  onAiAction,
}: Props) {
  const { updateBlock, blocks } = useEditor();
  const [filter, setFilter] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const prevFilterRef = useRef(filter);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const MENU_WIDTH = 240;

  const filtered = COMMANDS.filter(
    (c) => !filter || c.label.toLowerCase().includes(filter.toLowerCase()),
  );

  if (prevFilterRef.current !== filter) {
    prevFilterRef.current = filter;
    setActiveIdx(0);
  }

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-slash-menu]")) onClose();
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [onClose]);

  // Smart positioning: flip left if overflows right edge
  const safeLeft =
    left + MENU_WIDTH > window.innerWidth - 8
      ? Math.max(8, window.innerWidth - MENU_WIDTH - 8)
      : left;

  const select = (cmd: Command) => {
    if (cmd.action === "block" && cmd.blockType) {
      if (cmd.blockType === "code") {
        updateBlock(blockId, { type: "code", content: [{ text: "" }] });
      } else if (
        cmd.blockType === "bullet-list" ||
        cmd.blockType === "numbered-list"
      ) {
        const block = blocks.find((b) => b.id === blockId);
        updateBlock(blockId, {
          type: cmd.blockType,
          items: [[...(block?.content ?? [{ text: "" }])]],
        });
      } else {
        updateBlock(blockId, { type: cmd.blockType });
      }
      onClose();
    } else if (cmd.action === "ai" && cmd.aiAction) {
      onClose();
      onAiAction(blockId, cmd.aiAction);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[activeIdx]) select(filtered[activeIdx]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  const aiItems = filtered.filter((c) => c.category === "ai");
  const styleItems = filtered.filter((c) => c.category === "style");
  const globalIdx = (cmd: Command) => filtered.indexOf(cmd);

  return (
    <div
      ref={menuRef}
      data-slash-menu
      style={{ top, left: safeLeft, width: MENU_WIDTH }}
      className="fixed z-70 bg-popover border border-border rounded-xl shadow-xl overflow-hidden"
    >
      {/* Filter input */}
      <div className="flex items-center px-3 py-2 border-b border-border">
        <input
          ref={inputRef}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="/Filter..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-foreground/30 text-foreground"
        />
      </div>

      {/* Command list */}
      <div className="max-h-72 overflow-y-auto py-1">
        {filtered.length === 0 && (
          <p className="px-3 py-3 text-xs text-center text-foreground/30">
            No results
          </p>
        )}

        {aiItems.length > 0 && (
          <>
            <p className="px-3 pt-1.5 pb-0.5 text-[10px] font-semibold text-foreground/40 uppercase tracking-widest select-none">
              AI
            </p>
            {aiItems.map((cmd) => (
              <CommandRow
                key={cmd.label}
                cmd={cmd}
                active={activeIdx === globalIdx(cmd)}
                onMouseEnter={() => setActiveIdx(globalIdx(cmd))}
                onClick={() => select(cmd)}
              />
            ))}
          </>
        )}

        {styleItems.length > 0 && (
          <>
            <p className="px-3 pt-2 pb-0.5 text-[10px] font-semibold text-foreground/40 uppercase tracking-widest select-none">
              Style
            </p>
            {styleItems.map((cmd) => (
              <CommandRow
                key={cmd.label}
                cmd={cmd}
                active={activeIdx === globalIdx(cmd)}
                onMouseEnter={() => setActiveIdx(globalIdx(cmd))}
                onClick={() => select(cmd)}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function CommandRow({
  cmd,
  active,
  onMouseEnter,
  onClick,
}: {
  cmd: Command;
  active: boolean;
  onMouseEnter: () => void;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={`flex items-center gap-2.5 w-full px-3 py-1.5 cursor-pointer transition-colors font-[inherit] text-left ${
        active
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      }`}
    >
      <span className="shrink-0 opacity-60">{cmd.icon}</span>
      <span className="text-sm">{cmd.label}</span>
    </button>
  );
}
