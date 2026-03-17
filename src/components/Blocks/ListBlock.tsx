"use client";

import { useEffect, useRef } from "react";
import { type InlineNode, useEditor } from "@/contexts/EditorManager";
import { renderInlineHTML } from "./renderInline";

const ListBlock = ({
  id,
  items,
  ordered,
}: {
  id: string;
  items: InlineNode[][];
  ordered: boolean;
}) => {
  const blockRef = useRef<HTMLDivElement>(null);
  const { selectedBlock } = useEditor();

  useEffect(() => {
    const el = blockRef.current;
    if (!el) return;
    const itemEls = el.querySelectorAll<HTMLElement>("[data-item-index]");
    for (const itemEl of itemEls) {
      const idx = parseInt(itemEl.dataset.itemIndex ?? "0", 10);
      itemEl.innerHTML = renderInlineHTML(items[idx] ?? [{ text: "" }]);
    }
  }, [items]);

  return (
    <div ref={blockRef} data-id={id} className="relative w-full">
      {items.map((item, i) => {
        const isEmpty = item.every((n) => !n.text);
        return (
          <p
            // biome-ignore lint/suspicious/noArrayIndexKey: list items are positionally identified
            key={i}
            data-item-index={i}
            data-marker={ordered ? `${i + 1}.` : "•"}
            className={`relative w-full min-h-7 cursor-text px-22 pl-28 py-1
              after:pointer-events-none after:absolute after:inset-0 after:flex after:items-center after:pl-28
              after:text-foreground/30 after:transition-opacity after:duration-250
              after:content-['List_item…']
              ${selectedBlock === id && isEmpty ? "after:opacity-100" : "after:opacity-0"}
            `}
          />
        );
      })}
    </div>
  );
};

export default ListBlock;
