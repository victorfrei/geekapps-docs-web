"use client";

/**
 * EditorFloatingBar — action pill pinned to the bottom-center of the editor.
 *
 * Design pattern (mirrors FloatingBar):
 *  - fixed bottom-6, centered via left-1/2 -translate-x-1/2, z-50
 *  - bg-gray-900 rounded-full px-3 py-2 shadow-xl
 *    (dark pill works on both light and dark themes)
 *  - Sections separated by a vertical h-5 w-px bg-white/15 divider
 *
 * Sections (left → right):
 *  1. Stacked collaborator avatars (size-7, -ml-2 overlap, ring-2)
 *  2. Divider
 *  3. Publicar button (GlobeIcon + label)
 *  4. Divider
 *  5. ThemeSwitch (moon/sun icon)
 */

import { GlobeIcon } from "lucide-react";
import Avatar from "@/components/Avatar";
import ThemeSwitch from "@/components/ThemeSwitch";

interface EditorFloatingBarProps {
  /** Avatar seed names for collaborator stacking. */
  collaborators?: string[];
}

export function EditorFloatingBar({
  collaborators = [],
}: EditorFloatingBarProps) {
  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-gray-900 px-4 py-2 shadow-xl">
      {/* Collaborator avatars */}
      {collaborators.length > 0 && (
        <div className="flex items-center">
          {collaborators.map((name, i) => (
            <Avatar
              key={name}
              name={name}
              size={28}
              className={`ring-2 ring-gray-900 ${i > 0 ? "-ml-2" : ""}`}
            />
          ))}
        </div>
      )}

      {collaborators.length > 0 && (
        <span className="h-5 w-px bg-white/15" aria-hidden />
      )}

      {/* Publish */}
      <button
        type="button"
        className="flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium text-white/80 transition-colors hover:bg-white/10"
      >
        <GlobeIcon className="size-4" />
        Publicar
      </button>

      <span className="h-5 w-px bg-white/15" aria-hidden />

      {/* Theme switch — override default styles to fit the dark pill */}
      <div className="[&_button]:text-white/60 [&_button]:hover:bg-white/10 [&_svg]:size-4">
        <ThemeSwitch />
      </div>
    </div>
  );
}
