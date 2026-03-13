import { HDivider, MItem } from "./primitives";

export function MoreMenu({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute top-[calc(100%+10px)] right-0 rounded-2xl shadow-xl bg-popover border border-border p-1.5 min-w-[160px] z-[200]">
      <MItem label="Superscript" />
      <MItem label="Subscript" />
      <HDivider />
      <MItem label="Clear formatting" onClick={onClose} />
    </div>
  );
}
