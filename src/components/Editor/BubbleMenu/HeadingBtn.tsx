import { ChevronDown } from "lucide-react";
import { HEADING_OPTIONS } from "./constants";
import { MItem } from "./primitives";
import type { BlockType } from "@/contexts/EditorManager";

export function HeadingBtn({
  blockType,
  open,
  onToggle,
  onSelect,
}: {
  blockType: BlockType;
  open: boolean;
  onToggle: () => void;
  onSelect: (type: BlockType) => void;
}) {
  const current =
    HEADING_OPTIONS.find((o) => o.type === blockType) ?? HEADING_OPTIONS[0];

  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-none text-sm font-medium cursor-pointer transition-colors
          ${open ? "bg-muted text-foreground" : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}
      >
        {current.label}
        <ChevronDown size={12} className="opacity-50" />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+8px)] left-0 rounded-2xl shadow-xl bg-popover border border-border p-1.5 min-w-38 z-200">
          {HEADING_OPTIONS.map((opt) => (
            <MItem
              key={opt.type}
              label={opt.label}
              active={blockType === opt.type}
              onClick={() => onSelect(opt.type)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
