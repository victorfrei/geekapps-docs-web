"use client";

/**
 * ProjectEditorShell — full project editor layout as a client component.
 *
 * Layout (two-column, full-height):
 *
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │  w-52 sidebar     │  flex-1 right column                   │
 *   ├───────────────────┼────────────────────────────────────────│
 *   │  h-14 back link   │  h-14 minimalist header                │ ← border-b
 *   │  (border-b aligns with header border-b → continuous line)  │
 *   ├───────────────────┼────────────────────────────────────────│
 *   │  PageNav          │  Editor                                │
 *   │  (overflow-y-auto │  (EditorManagerProvider key=pageId)    │
 *   └───────────────────┴────────────────────────────────────────┘
 *
 * Page creation:
 *  - "+" button in PageNav calls handleAddPage(versionId)
 *  - Generates a unique name ("Nova página", "Nova página 2", …)
 *  - Creates a real DocPage and sets it as selected immediately
 *  - key={selectedPageId} on EditorManagerProvider remounts a fresh
 *    editor for each page (no shared block state between pages)
 *
 * Avatar stacking:
 *  - Collaborators (jose, teresa, bruno): ring-2 + -ml-3 overlap
 *  - Publish button follows with a small gap
 *  - victor: current-user avatar, always last
 */

import { ChevronDownIcon, GlobeIcon } from "lucide-react";
import { useState } from "react";
import Avatar from "@/components/Avatar";
import { PageNav } from "@/components/dashboard/PageNav";
import Editor from "@/components/Editor/Editor";
import ThemeSwitch from "@/components/ThemeSwitch";
import { EditorManagerProvider } from "@/contexts/EditorManager";
import { createPageId } from "@/lib/field-utils";
import type { Organization, Project } from "@/lib/mock-data";

interface ProjectEditorShellProps {
  org: Organization;
  project: Project;
}

export function ProjectEditorShell({ org, project }: ProjectEditorShellProps) {
  const [versions, setVersions] = useState(project.versions);
  const [selectedPageId, setSelectedPageId] = useState(
    project.versions[0]?.pages[0]?.id ?? "",
  );

  function handleAddPage(versionId: string) {
    const existingNames = new Set(
      versions.find((v) => v.id === versionId)?.pages.map((p) => p.name) ?? [],
    );
    let name = "Nova página";
    let counter = 2;
    while (existingNames.has(name)) {
      name = `Nova página ${counter}`;
      counter++;
    }
    const newPage = { id: createPageId(), name, sections: [], routes: [] };
    setVersions((prev) =>
      prev.map((v) =>
        v.id === versionId ? { ...v, pages: [...v.pages, newPage] } : v,
      ),
    );
    setSelectedPageId(newPage.id);
  }

  const envStyle =
    project.environment === "Production"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
      : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400";

  return (
    <div className="flex h-full w-full bg-white dark:bg-[#0a0a0b]">
      {/* ── Left column: sidebar ─────────────────────────────────────────── */}
      <aside className="flex w-52 shrink-0 flex-col border-r border-gray-100 bg-gray-50 dark:border-white/6 dark:bg-[#0f0f10]">
        {/* Back link — h-14 matches header; border-b creates continuous divider */}
        <div className="flex h-14 shrink-0 items-center border-b border-gray-100 px-3 dark:border-white/6">
          <a
            href={`/organizations/${org.id}`}
            className="flex w-full items-center gap-1.5 truncate rounded-lg px-2 py-1.5 text-sm text-gray-500 transition-colors hover:bg-gray-200/60 hover:text-gray-700 dark:text-white/40 dark:hover:bg-white/5 dark:hover:text-white/70"
          >
            <span
              className="shrink-0 text-gray-400 dark:text-white/25"
              aria-hidden
            >
              ←
            </span>
            <span className="truncate">{org.name}</span>
          </a>
        </div>

        {/* Scrollable page list */}
        <PageNav
          versions={versions}
          selectedPageId={selectedPageId}
          onSelectPage={setSelectedPageId}
          onAddPage={handleAddPage}
        />
      </aside>

      {/* ── Right column: header + editor ───────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Minimalist header */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-100 bg-white/90 px-5 backdrop-blur-sm dark:border-white/6 dark:bg-[#0a0a0b]/90">
          {/* Left — project name + version dropdown + env pill */}
          <div className="flex min-w-0 items-center gap-2">
            <div className="group flex min-w-0 items-center">
              <button
                type="button"
                className="truncate rounded-l-full py-1.5 pl-3 pr-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 group-hover:bg-gray-50 dark:text-white/80 dark:hover:bg-white/5 dark:group-hover:bg-white/3"
              >
                {project.name}
              </button>
              <button
                type="button"
                title="Versões"
                className="rounded-r-full p-1.5 text-gray-400 transition-colors hover:bg-gray-100 group-hover:bg-gray-50 dark:text-white/30 dark:hover:bg-white/5"
              >
                <ChevronDownIcon className="size-4" strokeWidth={1.6} />
              </button>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${envStyle}`}
            >
              {project.environment}
            </span>
          </div>

          {/* Right — theme switch, collaborator avatars, publish, user avatar */}
          <div className="flex shrink-0 items-center gap-3">
            <ThemeSwitch />

            {/* Stacked collaborator avatars */}
            <div className="flex items-center">
              <Avatar
                name="jose"
                className="ring-2 ring-white dark:ring-[#0a0a0b]"
              />
              <Avatar
                name="teresa"
                className="-ml-3 ring-2 ring-white dark:ring-[#0a0a0b]"
              />
              <Avatar
                name="bruno"
                className="-ml-3 ring-2 ring-white dark:ring-[#0a0a0b]"
              />
            </div>

            {/* Publish */}
            <button
              type="button"
              className="flex items-center gap-2 rounded-full bg-blue-500 px-4 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              <GlobeIcon className="size-4" />
              Publicar
            </button>

            {/* Current user avatar */}
            <Avatar
              name="victor"
              className="cursor-pointer ring-2 ring-white dark:ring-[#0a0a0b]"
            />
          </div>
        </header>

        {/* Editor — EditorManagerProvider remounts on page switch via key */}
        <main className="flex-1 overflow-hidden">
          <EditorManagerProvider key={selectedPageId}>
            <Editor />
          </EditorManagerProvider>
        </main>
      </div>
    </div>
  );
}
