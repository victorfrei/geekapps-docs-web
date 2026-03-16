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
  description: string;
  icon: React.ReactNode;
  category: "ai" | "style";
  action: "block" | "ai";
  blockType?: BlockType;
  aiAction?: string;
};

const COMMANDS: Command[] = [
  // AI
  {
    label: "Continue Writing",
    description: "Let AI continue the text",
    icon: <Wand2 size={15} />,
    category: "ai",
    action: "ai",
    aiAction: "continue",
  },
  {
    label: "Ask AI",
    description: "Ask AI anything",
    icon: <Sparkles size={15} />,
    category: "ai",
    action: "ai",
    aiAction: "ask",
  },
  // Style
  {
    label: "Text",
    description: "Plain paragraph",
    icon: <Text size={15} />,
    category: "style",
    action: "block",
    blockType: "p",
  },
  {
    label: "Heading 1",
    description: "Large section heading",
    icon: <Heading1 size={15} />,
    category: "style",
    action: "block",
    blockType: "h1",
  },
  {
    label: "Heading 2",
    description: "Medium section heading",
    icon: <Heading2 size={15} />,
    category: "style",
    action: "block",
    blockType: "h2",
  },
  {
    label: "Heading 3",
    description: "Small section heading",
    icon: <Heading3 size={15} />,
    category: "style",
    action: "block",
    blockType: "h3",
  },
  {
    label: "Heading 4",
    description: "Extra small heading",
    icon: <Heading4 size={15} />,
    category: "style",
    action: "block",
    blockType: "h4",
  },
  {
    label: "Bullet List",
    description: "Unordered list",
    icon: <List size={15} />,
    category: "style",
    action: "block",
    blockType: "bullet-list",
  },
  {
    label: "Numbered List",
    description: "Ordered list",
    icon: <ListOrdered size={15} />,
    category: "style",
    action: "block",
    blockType: "numbered-list",
  },
  {
    label: "Blockquote",
    description: "Quoted text",
    icon: <Quote size={15} />,
    category: "style",
    action: "block",
    blockType: "quote",
  },
  {
    label: "Code Block",
    description: "Code with syntax highlighting",
    icon: <Code2 size={15} />,
    category: "style",
    action: "block",
    blockType: "code",
  },
  {
    label: "Summary",
    description: "Summarize above content",
    icon: <AlignLeft size={15} />,
    category: "ai",
    action: "ai",
    aiAction: "summarize",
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
  const { updateBlock } = useEditor();
  const [filter, setFilter] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const prevFilterRef = useRef(filter);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = COMMANDS.filter(
    (c) =>
      !filter ||
      c.label.toLowerCase().includes(filter.toLowerCase()) ||
      c.description.toLowerCase().includes(filter.toLowerCase()),
  );

  // Reset active index when filter changes (derived, no extra effect needed)
  if (prevFilterRef.current !== filter) {
    prevFilterRef.current = filter;
    setActiveIdx(0);
  }

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close on outside click
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-slash-menu]")) onClose();
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [onClose]);

  const select = (cmd: Command) => {
    if (cmd.action === "block" && cmd.blockType) {
      if (cmd.blockType === "code") {
        updateBlock(blockId, {
          type: "code",
          content: [{ text: "" }],
        });
      } else {
        updateBlock(blockId, { type: cmd.blockType });
      }
      onClose();
    } else if (cmd.action === "ai" && cmd.aiAction) {
      onClose();
      if (cmd.aiAction === "ask") {
        onAiAction(blockId, "ask");
      } else {
        onAiAction(blockId, cmd.aiAction);
      }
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
      data-slash-menu
      style={{ top, left }}
      className="fixed z-[70] w-72 bg-popover border border-border rounded-xl shadow-xl overflow-hidden"
    >
      {/* Filter input */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-border">
        <span className="text-foreground/30 font-mono text-sm">/</span>
        <input
          ref={inputRef}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Filter commands…"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-foreground/30 text-foreground"
        />
      </div>

      {/* Command list */}
      <div ref={listRef} className="max-h-80 overflow-y-auto p-1">
        {filtered.length === 0 && (
          <p className="px-3 py-4 text-sm text-center text-foreground/30">
            No results
          </p>
        )}

        {aiItems.length > 0 && (
          <>
            <p className="px-2.5 py-1 text-[10px] font-semibold text-foreground/30 uppercase tracking-widest select-none">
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
            <p className="px-2.5 py-1 text-[10px] font-semibold text-foreground/30 uppercase tracking-widest select-none mt-1">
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
      className={`flex items-center gap-3 w-full px-2.5 py-2 rounded-lg cursor-pointer transition-colors font-[inherit] text-left ${
        active
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:bg-muted/60"
      }`}
    >
      <span
        className={`shrink-0 w-8 h-8 flex items-center justify-center rounded-lg border border-border ${
          active ? "bg-background" : "bg-muted/40"
        }`}
      >
        {cmd.icon}
      </span>
      <span>
        <span className="block text-sm font-medium leading-tight">
          {cmd.label}
        </span>
        <span className="block text-xs opacity-50 leading-tight mt-0.5">
          {cmd.description}
        </span>
      </span>
    </button>
  );
}
