import { HDivider, MItem } from "./primitives";

export function MoreMenu({
  above,
  onClose,
}: {
  above?: boolean;
  onClose: () => void;
}) {
  return (
    <div
      className={`absolute ${above ? "bottom-[calc(100%+10px)]" : "top-[calc(100%+10px)]"} right-0 rounded-2xl shadow-xl bg-popover border border-border p-1.5 min-w-40 z-200`}
    >
      <MItem label="Superscript" />
      <MItem label="Subscript" />
      <HDivider />
      <MItem label="Clear formatting" onClick={onClose} />
    </div>
  );
}
