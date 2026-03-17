import { useEffect, useRef } from "react";
import { CornerDownLeft, ExternalLink, Link, Trash2 } from "lucide-react";
import { ToolBtn, VDivider } from "./primitives";

export function LinkPanel({
  above,
  linkVal,
  setLinkVal,
  onClose,
}: {
  above?: boolean;
  linkVal: string;
  setLinkVal: (val: string) => void;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div
      className={`absolute ${above ? "bottom-[calc(100%+10px)]" : "top-[calc(100%+10px)]"} left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1.5 rounded-2xl shadow-xl bg-popover border border-border min-w-75 z-200`}
    >
      <Link size={15} className="text-muted-foreground shrink-0" />
      <input
        ref={inputRef}
        value={linkVal}
        onChange={(e) => setLinkVal(e.target.value)}
        placeholder="Paste a link..."
        className="flex-1 bg-transparent border-none outline-none text-muted-foreground text-sm font-[inherit] placeholder:text-muted-foreground/50"
      />
      <VDivider />
      <ToolBtn onClick={onClose}>
        <CornerDownLeft size={15} />
      </ToolBtn>
      <ToolBtn>
        <ExternalLink size={15} />
      </ToolBtn>
      <ToolBtn onClick={() => setLinkVal("")}>
        <Trash2 size={15} />
      </ToolBtn>
    </div>
  );
}
