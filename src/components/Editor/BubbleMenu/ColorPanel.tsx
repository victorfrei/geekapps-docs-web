import { useState } from "react";
import { ColorDot } from "./ColorBtn";
import { HIGHLIGHT_COLORS, RECENTLY_USED, TEXT_COLORS } from "./constants";

export function ColorPanel({
  above,
  textColor,
  setTextColor,
  highlight,
  setHighlight,
}: {
  above?: boolean;
  textColor: string;
  setTextColor: (c: string) => void;
  highlight: string;
  setHighlight: (c: string) => void;
}) {
  const [colorTab, setColorTab] = useState<"text" | "highlight">("text");

  return (
    <div
      className={`absolute ${above ? "bottom-[calc(100%+10px)]" : "top-[calc(100%+10px)]"} right-0 rounded-2xl shadow-xl bg-popover border border-border p-3.5 min-w-55 z-200`}
    >
      <p className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-widest mb-2">
        Recently Used
      </p>
      <div className="flex gap-1.5 mb-3.5">
        {RECENTLY_USED.map((c) => (
          <ColorDot
            key={c}
            color={c}
            textLabel
            selected={textColor === c}
            onClick={() => setTextColor(c)}
          />
        ))}
      </div>
      <div className="flex gap-1 mb-3 bg-muted rounded-xl p-1">
        {(["text", "highlight"] as const).map((tab) => (
          <button
            type="button"
            key={tab}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setColorTab(tab)}
            className={`flex-1 py-1 px-1.5 rounded-lg border-none text-xs cursor-pointer font-[inherit] transition-colors
              ${colorTab === tab ? "bg-background text-foreground shadow-sm" : "bg-transparent text-muted-foreground hover:text-foreground"}`}
          >
            {tab === "text" ? "Text" : "Highlight"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {(colorTab === "text" ? TEXT_COLORS : HIGHLIGHT_COLORS).map((c) => (
          <ColorDot
            key={c}
            color={c}
            textLabel={colorTab === "text"}
            selected={colorTab === "text" ? textColor === c : highlight === c}
            onClick={() =>
              colorTab === "text" ? setTextColor(c) : setHighlight(c)
            }
          />
        ))}
      </div>
    </div>
  );
}
