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
 *  3. Publicar button (GlobeIcon + label) — with loading/published states
 *  4. Divider
 *  5. ThemeSwitch (moon/sun icon)
 */

import { CheckIcon, GlobeIcon, Loader2Icon } from "lucide-react";
import Avatar from "@/components/Avatar";
import ThemeSwitch from "@/components/ThemeSwitch";
import { useDocSite } from "@/contexts/DocSiteContext";

interface EditorFloatingBarProps {
  /** Avatar seed names for collaborator stacking. */
  collaborators?: string[];
}

export function EditorFloatingBar({
  collaborators = [],
}: EditorFloatingBarProps) {
  const { publish, publishState, isSaving, lastSaved } = useDocSite();

  const savedLabel = lastSaved
    ? `Salvo às ${new Date(lastSaved).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`
    : null;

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

      {/* Save indicator */}
      {isSaving ? (
        <span className="flex items-center gap-1 text-xs text-white/40">
          <Loader2Icon className="size-3 animate-spin" />
          Salvando…
        </span>
      ) : savedLabel ? (
        <span className="text-xs text-white/40">{savedLabel}</span>
      ) : null}

      {(isSaving || savedLabel) && (
        <span className="h-5 w-px bg-white/15" aria-hidden />
      )}

      {/* Publish */}
      <button
        type="button"
        onClick={publish}
        disabled={publishState === "publishing"}
        className="flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 disabled:opacity-60"
      >
        {publishState === "publishing" ? (
          <>
            <Loader2Icon className="size-4 animate-spin" />
            Publicando…
          </>
        ) : publishState === "published" ? (
          <>
            <CheckIcon className="size-4 text-emerald-400" />
            <span className="text-emerald-400">Publicado</span>
          </>
        ) : (
          <>
            <GlobeIcon className="size-4" />
            Publicar
          </>
        )}
      </button>

      <span className="h-5 w-px bg-white/15" aria-hidden />

      {/* Theme switch — override default styles to fit the dark pill */}
      <div className="[&_button]:text-white/60 [&_button]:hover:bg-white/10 [&_svg]:size-4">
        <ThemeSwitch />
      </div>
    </div>
  );
}
