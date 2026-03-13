import { useState } from "react";
import { Sparkles } from "lucide-react";
import { IMPROVE_ITEMS, TONE_OPTIONS, TRANSLATE_LANGS } from "./constants";
import { HDivider, MItem } from "./primitives";

export function ImproveBtn({
  active,
  onClick,
  onClose,
}: {
  active: boolean;
  onClick: () => void;
  onClose: () => void;
}) {
  const [toneOpen, setToneOpen] = useState(false);
  const [translateOpen, setTranslateOpen] = useState(false);

  return (
    <>
      <button
        onClick={onClick}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border-none text-sm font-medium cursor-pointer whitespace-nowrap transition-colors
          ${active ? "bg-muted text-foreground" : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}
      >
        <Sparkles size={16} /> Improve
      </button>

      {active && (
        <div className="absolute top-[calc(100%+10px)] left-0 rounded-2xl shadow-xl bg-background border border-border p-1.5 min-w-[200px] z-[200]">
          {IMPROVE_ITEMS.map((item, i) => {
            if (!item) return <HDivider key={i} />;
            const isTone = item.label === "Adjust tone";
            const isTranslate = item.label === "Translate";
            return (
              <div key={item.label} className="relative">
                <MItem
                  label={item.label}
                  hasSubmenu={item.hasSubmenu}
                  onMouseEnter={() => {
                    if (isTone) setToneOpen(true);
                    else setToneOpen(false);
                    if (isTranslate) setTranslateOpen(true);
                    else setTranslateOpen(false);
                  }}
                />
                {isTone && toneOpen && (
                  <div
                    className="absolute top-0 left-[calc(100%+6px)] rounded-2xl shadow-xl bg-popover border border-border p-1.5 max-h-[280px] overflow-y-auto min-w-[150px] z-[210]"
                    onMouseEnter={() => setToneOpen(true)}
                    onMouseLeave={() => setToneOpen(false)}
                  >
                    {TONE_OPTIONS.map((t) => (
                      <MItem key={t} label={t} onClick={onClose} />
                    ))}
                  </div>
                )}
                {isTranslate && translateOpen && (
                  <div
                    className="absolute top-0 left-[calc(100%+6px)] rounded-2xl shadow-xl bg-popover border border-border p-1.5 max-h-[280px] overflow-y-auto min-w-[140px] z-[210]"
                    onMouseEnter={() => setTranslateOpen(true)}
                    onMouseLeave={() => setTranslateOpen(false)}
                  >
                    {TRANSLATE_LANGS.map((l) => (
                      <MItem key={l} label={l} onClick={onClose} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
