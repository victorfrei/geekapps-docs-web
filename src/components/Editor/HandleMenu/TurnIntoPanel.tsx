"use client";

import { type BlockType, useEditor } from "@/contexts/EditorManager";

type Props = {
  blockId: string;
  subLeft?: number;
  subRight?: number;
  top: number;
  onClose: () => void;
};

type Option = { label: string; type: BlockType; icon: string };

const ALL_OPTIONS: Option[] = [
  { label: "Text", type: "p", icon: "¶" },
  { label: "Heading 1", type: "h1", icon: "H1" },
  { label: "Heading 2", type: "h2", icon: "H2" },
  { label: "Heading 3", type: "h3", icon: "H3" },
  { label: "Heading 4", type: "h4", icon: "H4" },
  { label: "Quote", type: "quote", icon: "❝" },
  { label: "Code Block", type: "code", icon: "</>" },
  { label: "Bullet List", type: "bullet-list", icon: "•" },
  { label: "Numbered List", type: "numbered-list", icon: "1." },
];

// Returns which types a given block type can turn into
function getCompatible(currentType: BlockType): BlockType[] {
  if (currentType === "code") {
    // code can only turn into text-like (content becomes plain text)
    return [
      "p",
      "h1",
      "h2",
      "h3",
      "h4",
      "quote",
      "bullet-list",
      "numbered-list",
    ];
  }
  if (currentType === "link") {
    // link turns into text-like (strips href)
    return [
      "p",
      "h1",
      "h2",
      "h3",
      "h4",
      "quote",
      "bullet-list",
      "numbered-list",
    ];
  }
  // text-like → all types except self
  return ALL_OPTIONS.map((o) => o.type).filter((t) => t !== currentType);
}

export function TurnIntoPanel({
  blockId,
  subLeft,
  subRight,
  top,
  onClose,
}: Props) {
  const { blocks, updateBlock } = useEditor();
  const block = blocks.find((b) => b.id === blockId);
  if (!block) return null;

  const compatible = getCompatible(block.type);
  const options = ALL_OPTIONS.filter((o) => compatible.includes(o.type));

  const handleSelect = (type: BlockType) => {
    if (type === "code") {
      const plainText = block.content.map((n) => n.text).join("");
      updateBlock(blockId, { type, content: [{ text: plainText }] });
    } else if (type === "bullet-list" || type === "numbered-list") {
      // Convert current content to first list item
      const currentContent =
        block.type === "bullet-list" || block.type === "numbered-list"
          ? (block.items ?? [block.content]).flat()
          : block.content;
      updateBlock(blockId, {
        type,
        items: [currentContent.length > 0 ? currentContent : [{ text: "" }]],
      });
    } else if (block.type === "bullet-list" || block.type === "numbered-list") {
      // Converting FROM list: flatten all items into content
      const flatContent = (block.items ?? [block.content])
        .flat()
        .filter((n) => n.text);
      updateBlock(blockId, {
        type,
        content: flatContent.length > 0 ? flatContent : [{ text: "" }],
      });
    } else {
      updateBlock(blockId, { type });
    }
    onClose();
  };

  return (
    <div
      role="menu"
      data-block-menu
      style={{
        position: "fixed",
        top,
        ...(subLeft !== undefined ? { left: subLeft } : { right: subRight }),
      }}
      className="z-60 w-48 bg-popover border border-border rounded-xl shadow-xl p-1"
    >
      <div className="px-2.5 py-1.5 text-xs font-semibold text-foreground/40 select-none">
        Turn into
      </div>
      <div className="h-px bg-border mb-1" />
      {options.map((opt) => (
        <button
          key={opt.type}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => handleSelect(opt.type)}
          className="flex items-center gap-2.5 w-full px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors font-[inherit] text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <span className="w-6 text-center text-xs font-mono opacity-60 shrink-0">
            {opt.icon}
          </span>
          {opt.label}
        </button>
      ))}
    </div>
  );
}
