"use client";

import { useCompletion } from "@ai-sdk/react";
import {
  AlignLeft,
  ArrowDownToLine,
  ChevronDown,
  Loader2,
  Pencil,
  Scissors,
  Smile,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useEditor } from "@/contexts/EditorManager";

type ActionKind = "edit" | "generate";

type Action = {
  label: string;
  icon: React.ReactNode;
  action: string;
  kind: ActionKind;
};

const EDIT_ACTIONS: Action[] = [
  {
    label: "Fix Grammar",
    icon: <Pencil size={13} />,
    action: "fix-grammar",
    kind: "edit",
  },
  {
    label: "Make Longer",
    icon: <AlignLeft size={13} />,
    action: "make-longer",
    kind: "edit",
  },
  {
    label: "Make Shorter",
    icon: <Scissors size={13} />,
    action: "make-shorter",
    kind: "edit",
  },
  {
    label: "Simplify",
    icon: <Wand2 size={13} />,
    action: "simplify",
    kind: "edit",
  },
  {
    label: "Improve Writing",
    icon: <Sparkles size={13} />,
    action: "improve",
    kind: "edit",
  },
  {
    label: "Emojify",
    icon: <Smile size={13} />,
    action: "emojify",
    kind: "edit",
  },
];

const GENERATE_ACTIONS: Action[] = [
  {
    label: "Continue Writing",
    icon: <ArrowDownToLine size={13} />,
    action: "continue",
    kind: "generate",
  },
  {
    label: "Summarize",
    icon: <AlignLeft size={13} />,
    action: "summarize",
    kind: "generate",
  },
];

type Props = {
  blockId: string;
  top: number;
  left: number;
  onClose: () => void;
};

export function AiMenu({ blockId, top, left, onClose }: Props) {
  const { blocks, updateBlock, insertAfter, removeBlock } = useEditor();
  const block = blocks.find((b) => b.id === blockId);

  const [customPrompt, setCustomPrompt] = useState("");
  const [pendingAction, setPendingAction] = useState<ActionKind | null>(null);
  const pendingActionRef = useRef<ActionKind>("edit");
  const targetBlockIdRef = useRef<string>(blockId);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top, left });

  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const h = el.offsetHeight;
    const w = el.offsetWidth;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setPos({
      top: Math.max(8, Math.min(top, vh - h - 8)),
      left: Math.max(8, Math.min(left, vw - w - 8)),
    });
  }, [top, left]);

  const blockContent = block?.content.map((n) => n.text).join("") ?? "";

  const { complete, completion, isLoading } = useCompletion({
    api: "/api/ai",
    streamProtocol: "text",
    onFinish: () => {
      setPendingAction(null);
      onClose();
    },
    onError: () => {
      // If a generate block was created, remove it on error
      if (
        pendingActionRef.current === "generate" &&
        targetBlockIdRef.current !== blockId
      ) {
        removeBlock(targetBlockIdRef.current);
      }
      targetBlockIdRef.current = blockId;
      setPendingAction(null);
    },
  });

  // Stream text into the target block as chunks arrive
  useEffect(() => {
    if (!completion) return;
    updateBlock(targetBlockIdRef.current, {
      content: [{ text: completion }],
    });
  }, [completion, updateBlock]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close on outside click (only when not loading)
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (isLoading) return;
      if (!(e.target as HTMLElement).closest("[data-ai-menu]")) onClose();
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [onClose, isLoading]);

  const trigger = (action: string, kind: ActionKind) => {
    if (isLoading) return;
    pendingActionRef.current = kind;
    setPendingAction(kind);

    if (kind === "generate") {
      // Create target block immediately so streaming fills it
      const newBlock = insertAfter(blockId, {
        type: "p",
        content: [{ text: "" }],
      });
      targetBlockIdRef.current = newBlock.id;
    } else {
      targetBlockIdRef.current = blockId;
    }

    complete(blockContent, { body: { action } });
  };

  const triggerCustom = () => {
    if (!customPrompt.trim() || isLoading) return;
    pendingActionRef.current = "edit";
    targetBlockIdRef.current = blockId;
    setPendingAction("edit");
    complete(blockContent, { body: { action: "custom", customPrompt } });
  };

  return (
    <div
      ref={menuRef}
      data-ai-menu
      role="menu"
      style={{ top: pos.top, left: pos.left }}
      className="fixed z-70 w-64 bg-popover border border-border rounded-xl shadow-xl overflow-hidden"
    >
      {/* Custom prompt input */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-border">
        <Sparkles size={13} className="text-violet-400 shrink-0" />
        <input
          ref={inputRef}
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") triggerCustom();
            if (e.key === "Escape" && !isLoading) onClose();
          }}
          placeholder="Ask AI anything…"
          disabled={isLoading}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-foreground/30 text-foreground disabled:opacity-50"
        />
        {customPrompt && (
          <button
            type="button"
            onClick={triggerCustom}
            disabled={isLoading}
            className="shrink-0 text-violet-400 hover:text-violet-300 transition-colors disabled:opacity-40"
          >
            {isLoading && pendingAction === "edit" ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <ChevronDown size={13} />
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (!isLoading) onClose();
          }}
          className="shrink-0 text-foreground/30 hover:text-foreground/60 transition-colors"
        >
          <X size={13} />
        </button>
      </div>

      {/* Edit actions */}
      <div className="p-1">
        <p className="px-2.5 py-1 text-[10px] font-semibold text-foreground/30 uppercase tracking-widest select-none">
          Edit
        </p>
        {EDIT_ACTIONS.map((a) => (
          <ActionBtn
            key={a.action}
            icon={a.icon}
            label={a.label}
            loading={isLoading}
            onClick={() => trigger(a.action, a.kind)}
          />
        ))}
      </div>

      <div className="h-px bg-border mx-2" />

      {/* Generate actions */}
      <div className="p-1">
        <p className="px-2.5 py-1 text-[10px] font-semibold text-foreground/30 uppercase tracking-widest select-none">
          Generate
        </p>
        {GENERATE_ACTIONS.map((a) => (
          <ActionBtn
            key={a.action}
            icon={a.icon}
            label={a.label}
            loading={isLoading}
            onClick={() => trigger(a.action, a.kind)}
          />
        ))}
      </div>
    </div>
  );
}

function ActionBtn({
  icon,
  label,
  loading,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={loading}
      className="flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer font-[inherit] disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <span className="opacity-60">{icon}</span>
      {label}
    </button>
  );
}
