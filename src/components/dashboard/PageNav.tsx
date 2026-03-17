"use client";

/**
 * PageNav — scrollable page list inside the project sidebar.
 *
 * Design pattern:
 *  - Fills the remaining sidebar height (flex-1, overflow-y-auto)
 *  - Version group header: font-mono 10 px uppercase, trailing "+" button
 *  - "+" → calls onAddPage(versionId), which creates the page in the shell and
 *    immediately selects it; no placeholder, creates a real page instantly
 *  - Page row (active):
 *      Light: bg-indigo-50 text-indigo-700 font-medium
 *             + 2 px indigo bar at left edge (absolute inset)
 *      Dark:  bg-indigo-500/10 text-indigo-400
 *  - Page row (idle):
 *      Light: text-gray-600 hover:bg-gray-100
 *      Dark:  text-white/50 hover:bg-white/5 hover:text-white/70
 *  - Route count badge: trailing, muted — hides when 0
 */

import { FileTextIcon, PlusIcon } from "lucide-react";
import type { Project } from "@/lib/mock-data";

interface PageNavProps {
  versions: Project["versions"];
  selectedPageId: string;
  onSelectPage: (pageId: string) => void;
  onAddPage: (versionId: string) => void;
}

export function PageNav({
  versions,
  selectedPageId,
  onSelectPage,
  onAddPage,
}: PageNavProps) {
  return (
    <nav className="flex-1 overflow-y-auto p-2">
      {versions.map((version) => (
        <div key={version.id} className="mb-4 last:mb-0">
          {/* Version heading */}
          <div className="mb-1 flex items-center justify-between px-2 py-0.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-gray-400 dark:text-white/25">
              {version.name}
            </span>
            <button
              type="button"
              title="Nova página"
              onClick={() => onAddPage(version.id)}
              className="flex h-4 w-4 items-center justify-center rounded text-gray-300 transition-colors hover:bg-gray-200 hover:text-gray-600 dark:text-white/20 dark:hover:bg-white/10 dark:hover:text-white/50"
            >
              <PlusIcon className="size-3" />
            </button>
          </div>

          {/* Page rows */}
          <div className="space-y-px">
            {version.pages.map((page) => {
              const active = page.id === selectedPageId;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => onSelectPage(page.id)}
                  className={[
                    "group relative flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] transition-colors",
                    active
                      ? "bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400"
                      : "text-gray-600 hover:bg-gray-100 dark:text-white/50 dark:hover:bg-white/5 dark:hover:text-white/70",
                  ].join(" ")}
                >
                  {/* Active indicator bar */}
                  {active && (
                    <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                  )}

                  <FileTextIcon
                    className={`size-3.5 shrink-0 ${
                      active
                        ? "text-indigo-500 dark:text-indigo-400"
                        : "text-gray-400 dark:text-white/25"
                    }`}
                  />

                  <span className="flex-1 truncate">{page.name}</span>

                  {page.routes.length > 0 && (
                    <span
                      className={`shrink-0 font-mono text-[10px] ${
                        active
                          ? "text-indigo-400 dark:text-indigo-500"
                          : "text-gray-300 dark:text-white/15"
                      }`}
                    >
                      {page.routes.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
