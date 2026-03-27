"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
import type {
  DocNavSection,
  DocSiteConfig,
  LucideIconName,
} from "@/lib/doc-site-types";
import { SectionRow } from "./SectionRow";

export interface DocNavbarProps {
  config: DocSiteConfig;
  mode: "editor" | "viewer";
  selectedPageId?: string | null;
  onSelectPage?: (pageId: string) => void;
  /** Editor only: clicking the search box triggers the global command menu */
  onSearchClick?: () => void;
  onAddSection?: () => void;
  onRemoveSection?: (id: string) => void;
  onUpdateSection?: (
    id: string,
    data: Partial<Pick<DocNavSection, "title" | "icon">>,
  ) => void;
  onAddPage?: (sectionId: string) => void;
  onRemovePage?: (pageId: string) => void;
  onUpdatePageMeta?: (
    pageId: string,
    data: { title?: string; icon?: LucideIconName; slug?: string },
  ) => void;
  onReorderPages?: (sectionId: string, orderedPageIds: string[]) => void;
  onAddSubPage?: (parentPageId: string) => void;
  onReorderSubPages?: (parentPageId: string, orderedChildIds: string[]) => void;
}

export function DocNavbar({
  config,
  mode,
  selectedPageId,
  onSelectPage,
  onSearchClick,
  onAddSection,
  onRemoveSection,
  onUpdateSection,
  onAddPage,
  onRemovePage,
  onUpdatePageMeta,
  onReorderPages,
  onAddSubPage,
  onReorderSubPages,
}: DocNavbarProps) {
  const [search, setSearch] = useState("");

  const navSections = search
    ? config.navbar
        .map((s) => ({
          ...s,
          pages: s.pages.filter((p) =>
            p.title.toLowerCase().includes(search.toLowerCase()),
          ),
        }))
        .filter((s) => s.pages.length > 0)
    : config.navbar;

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-gray-200 dark:border-white/6 bg-gray-50 dark:bg-[#0e0e0f]">
      <div className="flex h-full flex-col">
        {/* Search — triggers command menu in editor, filters locally in viewer */}
        <div className="border-b border-gray-200 dark:border-white/5 p-3">
          {onSearchClick ? (
            <button
              type="button"
              onClick={onSearchClick}
              className="flex w-full items-center gap-2 rounded-lg border border-gray-200 dark:border-white/8 bg-gray-100 dark:bg-white/4 px-3 py-2 text-left"
            >
              <svg
                className="size-3.5 shrink-0 text-gray-400 dark:text-white/30"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <span className="flex-1 text-sm text-gray-400 dark:text-white/25">
                Buscar...
              </span>
              <kbd className="hidden rounded border border-gray-200 dark:border-white/10 px-1 py-0.5 text-[10px] text-gray-400 dark:text-white/25 sm:block">
                ⌘K
              </kbd>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-white/8 bg-gray-100 dark:bg-white/4 px-3 py-2">
              <svg
                className="size-3.5 shrink-0 text-gray-400 dark:text-white/30"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/25 outline-none"
              />
            </div>
          )}
        </div>

        {/* Sections */}
        <div className="flex-1 overflow-y-auto px-2 py-3">
          {navSections.map((section) => (
            <SectionRow
              key={section.id}
              section={section}
              mode={mode}
              selectedPageId={selectedPageId}
              onSelectPage={onSelectPage}
              onRemove={() => onRemoveSection?.(section.id)}
              onUpdate={(data) => onUpdateSection?.(section.id, data)}
              onAddPage={() => onAddPage?.(section.id)}
              onRemovePage={onRemovePage}
              onUpdatePageMeta={onUpdatePageMeta}
              onReorderPages={(ids) => onReorderPages?.(section.id, ids)}
              onAddSubPage={onAddSubPage}
              onReorderSubPages={onReorderSubPages}
            />
          ))}

          {mode === "editor" && (
            <button
              type="button"
              onClick={onAddSection}
              className="mt-2 flex w-full items-center gap-1 rounded-md px-2 py-1 text-sm text-gray-400 dark:text-white/30 transition-colors hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-700 dark:hover:text-white/60"
            >
              <PlusIcon className="size-3.5" />
              Nova seção
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
