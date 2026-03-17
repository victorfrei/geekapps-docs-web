"use client";

/**
 * PageNav — left sidebar listing a project's versions and pages.
 *
 * Design pattern:
 *  - Width: w-52 (208 px), fixed within the flex layout
 *  - Light: bg-gray-50 border-r border-gray-100
 *  - Dark:  bg-[#0f0f10] border-r border-white/6
 *  - Version header: font-mono 10 px uppercase text-gray-400 / dark:text-white/25
 *  - Page row:
 *      Idle:   text-sm text-gray-600 hover:bg-gray-100
 *              dark: text-white/50 hover:bg-white/5
 *      Active: bg-indigo-50 text-indigo-700 font-medium + left 2 px indigo bar
 *              dark: bg-indigo-500/10 text-indigo-400
 *  - Route count badge: text-[10px] text-gray-300 / dark:text-white/15 (trailing)
 *  - "+" add-page button: per-version, top-right of version header
 */

import { FileTextIcon, PlusIcon } from "lucide-react";
import type { Project } from "@/lib/mock-data";

interface PageNavProps {
  project: Project;
  selectedPageId: string;
  onSelectPage: (pageId: string) => void;
}

export function PageNav({
  project,
  selectedPageId,
  onSelectPage,
}: PageNavProps) {
  return (
    <aside className="flex w-52 shrink-0 flex-col overflow-y-auto border-r border-gray-100 bg-gray-50 dark:border-white/6 dark:bg-[#0f0f10]">
      {/* Header */}
      <div className="border-b border-gray-100 px-4 py-3 dark:border-white/6">
        <p className="font-mono text-[10px] uppercase tracking-widest text-gray-400 dark:text-white/25">
          Páginas
        </p>
      </div>

      {/* Versions + pages */}
      <div className="flex-1 overflow-y-auto p-2">
        {project.versions.map((version) => (
          <div key={version.id} className="mb-4 last:mb-0">
            {/* Version heading */}
            <div className="mb-1 flex items-center justify-between px-2 py-1">
              <span className="font-mono text-[10px] uppercase tracking-wider text-gray-400 dark:text-white/25">
                {version.name}
              </span>
              <button
                type="button"
                title="Nova página"
                className="flex h-4 w-4 items-center justify-center rounded text-gray-300 transition-colors hover:bg-gray-200 hover:text-gray-500 dark:text-white/20 dark:hover:bg-white/10 dark:hover:text-white/50"
              >
                <PlusIcon className="size-3" />
              </button>
            </div>

            {/* Page list */}
            <div className="space-y-px">
              {version.pages.map((page) => {
                const isActive = page.id === selectedPageId;
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => onSelectPage(page.id)}
                    className={[
                      "group relative flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] transition-colors",
                      isActive
                        ? "bg-indigo-50 text-indigo-700 font-medium dark:bg-indigo-500/10 dark:text-indigo-400"
                        : "text-gray-600 hover:bg-gray-100 dark:text-white/50 dark:hover:bg-white/5 dark:hover:text-white/70",
                    ].join(" ")}
                  >
                    {/* Active indicator bar */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                    )}

                    <FileTextIcon
                      className={`size-3.5 shrink-0 ${
                        isActive
                          ? "text-indigo-500 dark:text-indigo-400"
                          : "text-gray-400 dark:text-white/25"
                      }`}
                    />

                    <span className="flex-1 truncate">{page.name}</span>

                    {/* Route count badge */}
                    {page.routes.length > 0 && (
                      <span
                        className={`shrink-0 font-mono text-[10px] ${
                          isActive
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
      </div>
    </aside>
  );
}
