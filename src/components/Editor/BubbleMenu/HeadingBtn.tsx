import { ChevronDown } from "lucide-react";
import { HEADING_OPTIONS } from "./constants";
import { MItem } from "./primitives";

export function HeadingBtn({
  heading,
  open,
  onToggle,
  onSelect,
}: {
  heading: string;
  open: boolean;
  onToggle: () => void;
  onSelect: (opt: string) => void;
}) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-none text-sm font-medium cursor-pointer transition-colors
          ${open ? "bg-muted text-foreground" : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}
      >
        {heading}
        <ChevronDown size={12} className="opacity-50" />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+8px)] left-0 rounded-2xl shadow-xl bg-popover border border-border p-1.5 min-w-[140px] z-[200]">
          {HEADING_OPTIONS.map((opt) => (
            <MItem key={opt} label={opt} active={heading === opt} onClick={() => onSelect(opt)} />
          ))}
        </div>
      )}
    </div>
  );
}
