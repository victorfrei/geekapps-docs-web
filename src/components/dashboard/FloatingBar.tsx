/**
 * FloatingBar — dark pill action bar pinned to viewport bottom-center.
 *
 * Design pattern:
 *  - fixed bottom-6, centered via left-1/2 -translate-x-1/2
 *  - bg-gray-900 rounded-full px-2 py-2 shadow-xl (dark pill works on both themes)
 *  - Buttons: 36×36 px rounded-full text-white/80 · hover: bg-white/10
 *  - z-50 to float above all content
 */

import { PlusIcon, SearchIcon, SparklesIcon } from "lucide-react";

const ACTIONS = [
  { icon: PlusIcon, label: "Criar" },
  { icon: SearchIcon, label: "Buscar" },
  { icon: SparklesIcon, label: "IA" },
] as const;

export function FloatingBar() {
  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-gray-900 px-2 py-2 shadow-xl">
      {ACTIONS.map(({ icon: Icon, label }) => (
        <button
          key={label}
          type="button"
          title={label}
          className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10"
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  );
}
