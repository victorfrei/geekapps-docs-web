import { ChevronRight } from "lucide-react";

export function VDivider() {
  return <div className="w-px h-[18px] bg-border mx-1 shrink-0" />;
}

export function HDivider() {
  return <div className="h-px bg-border my-1 mx-1" />;
}

export function ToolBtn({
  children,
  active,
  onMouseDown,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onMouseDown?: React.MouseEventHandler;
  onClick?: () => void;
}) {
  return (
    <button
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown?.(e);
      }}
      onClick={onClick}
      className={`flex items-center justify-center w-8 h-8 rounded-lg border-none shrink-0 cursor-pointer transition-colors
        ${active ? "bg-muted text-foreground" : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}

export function MItem({
  label,
  hasSubmenu,
  onClick,
  active,
  onMouseEnter,
  onMouseLeave,
}: {
  label: string;
  hasSubmenu?: boolean;
  onClick?: () => void;
  active?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  return (
    <button
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`flex items-center justify-between gap-2 w-full px-2.5 py-1.5 border-none text-sm cursor-pointer rounded-md text-left whitespace-nowrap transition-colors font-[inherit]
        ${active ? "bg-muted text-foreground" : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}
    >
      {label}
      {hasSubmenu && <ChevronRight size={12} className="opacity-50" />}
    </button>
  );
}
