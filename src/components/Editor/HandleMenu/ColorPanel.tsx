"use client";

import { useState } from "react";
import { useEditor } from "@/contexts/EditorManager";
import { BLOCK_BG_COLORS, BLOCK_TEXT_COLORS } from "./colors";

type Props = {
  blockId: string;
  // fixed positioning: right edge of this panel = right edge of BlockMenu
  // We pass the menu's left so we can compute left = menuLeft - panelWidth - gap
  menuLeft: number;
  top: number;
  onClose: () => void;
};

export function ColorPanel({ blockId, menuLeft, top, onClose }: Props) {
  const { blocks, updateBlock } = useEditor();
  const block = blocks.find((b) => b.id === blockId);
  const [tab, setTab] = useState<"text" | "bg">("text");

  const currentText = block?.textColor ?? "";
  const currentBg = block?.bgColor ?? "";

  const swatches = tab === "text" ? BLOCK_TEXT_COLORS : BLOCK_BG_COLORS;

  return (
    // position to the left of the BlockMenu (which is positioned via CSS `right`)
    <div
      role="menu"
      data-block-menu
      style={{
        position: "fixed",
        top,
        right: menuLeft + 4, // menuLeft is window.innerWidth - rect.left + 8
      }}
      className="z-[60] w-52 bg-popover border border-border rounded-xl shadow-xl p-2"
    >
      {/* tabs */}
      <div className="flex gap-1 bg-muted rounded-lg p-0.5 mb-2.5">
        {(["text", "bg"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setTab(t)}
            className={`flex-1 py-1 text-xs rounded-md transition-colors cursor-pointer font-[inherit] ${
              tab === t
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "text" ? "Text" : "Background"}
          </button>
        ))}
      </div>

      {/* swatches */}
      <div className="flex flex-col gap-0.5">
        {swatches.map((swatch) => {
          const active =
            tab === "text"
              ? currentText === swatch.value
              : currentBg === swatch.value;
          return (
            <button
              key={swatch.value}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (tab === "text") {
                  updateBlock(blockId, {
                    textColor: swatch.value || undefined,
                  });
                } else {
                  updateBlock(blockId, { bgColor: swatch.value || undefined });
                }
                onClose();
              }}
              className={`flex items-center gap-2.5 w-full px-2 py-1.5 rounded-lg cursor-pointer transition-colors font-[inherit] text-sm text-left ${
                active ? "bg-muted" : "hover:bg-muted/60"
              }`}
            >
              {/* preview dot */}
              <span
                className="shrink-0 w-4 h-4 rounded-sm border border-border"
                style={{
                  backgroundColor:
                    swatch.value ||
                    (tab === "text" ? "transparent" : "rgba(255,255,255,0.04)"),
                }}
              />
              <span className="text-foreground/80">{swatch.label}</span>
              {active && (
                <span className="ml-auto text-foreground/40 text-xs">✓</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
