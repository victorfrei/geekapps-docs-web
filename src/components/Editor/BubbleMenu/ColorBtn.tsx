import { ChevronDown } from "lucide-react";

export function ColorBtn({
  active,
  color,
  onClick,
}: {
  active: boolean;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg border-none cursor-pointer shrink-0 transition-colors
        ${active ? "bg-muted text-foreground" : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}
    >
      <span className="text-sm font-bold leading-none">A</span>
      <span className="w-3.5 h-0.5 rounded-sm" style={{ background: color }} />
      <ChevronDown size={11} className="opacity-40 mt-px" />
    </button>
  );
}

export function ColorDot({
  color,
  textLabel,
  selected,
  onClick,
}: {
  color: string;
  textLabel?: boolean;
  selected?: boolean;
  onClick?: () => void;
}) {
  const isEmpty = color === "transparent";
  return (
    <button
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`w-6 h-6 rounded-full cursor-pointer flex items-center justify-center box-border transition-all relative overflow-hidden
        ${selected ? "ring-2 ring-foreground ring-offset-1 ring-offset-popover" : "hover:ring-1 hover:ring-muted-foreground"}`}
      style={{
        background: textLabel
          ? "transparent"
          : isEmpty
            ? "var(--muted)"
            : color,
        border: "none",
      }}
    >
      {isEmpty && (
        <div className="absolute w-[150%] h-px bg-muted-foreground/40 rotate-[-45deg] rounded-sm" />
      )}
      {textLabel && !isEmpty && (
        <span className="text-xs font-bold" style={{ color }}>
          A
        </span>
      )}
    </button>
  );
}
