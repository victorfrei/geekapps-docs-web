"use client";

/**
 * ProjectEditorShell — project editor layout using the unified Sidebar.
 *
 * Layout:
 *   ┌──────────────────────┬──────────────────────────────────────┐
 *   │  Sidebar (unified)   │  overflow-y-auto main area           │
 *   │  ─ org switcher      │   ┌──────────────────────────────┐   │
 *   │  ─ primary nav       │   │  Cover (gradient, toggleable) │   │
 *   │  ─ DOCUMENTOS        │   ├──────────────────────────────┤   │
 *   │    ▶ current doc ▼   │   │  Page title (editable input) │   │
 *   │      • Page A ←active│   ├──────────────────────────────┤   │
 *   │      • Page B        │   │  Block editor (max-w-180)    │   │
 *   │      + Nova página   │   └──────────────────────────────┘   │
 *   │    ▶ other docs      │                                      │
 *   │    + Novo doc        │      [EditorFloatingBar fixed]       │
 *   └──────────────────────┴──────────────────────────────────────┘
 */

import { ImageIcon } from "lucide-react";
import { useState } from "react";
import { EditorFloatingBar } from "@/components/dashboard/EditorFloatingBar";
import { Sidebar } from "@/components/dashboard/Sidebar";
import Editor from "@/components/Editor/Editor";
import { EditorManagerProvider } from "@/contexts/EditorManager";
import { createPageId } from "@/lib/field-utils";
import type { Organization, Project } from "@/lib/mock-data";

// ─── Cover gradients ─────────────────────────────────────────────────────────

const COVER_GRADIENTS = [
  "from-violet-500 via-purple-500 to-indigo-600",
  "from-blue-500 via-cyan-400 to-teal-500",
  "from-emerald-400 via-teal-500 to-cyan-600",
  "from-orange-400 via-rose-500 to-pink-600",
  "from-indigo-400 via-blue-500 to-cyan-500",
  "from-amber-400 via-orange-500 to-rose-500",
];

function getCoverGradient(pageId: string) {
  const sum = pageId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return COVER_GRADIENTS[sum % COVER_GRADIENTS.length];
}

// ─── Props ───────────────────────────────────────────────────────────────────

interface ProjectEditorShellProps {
  org: Organization;
  project: Project;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function ProjectEditorShell({ org, project }: ProjectEditorShellProps) {
  const [versions, setVersions] = useState(project.versions);
  const [selectedPageId, setSelectedPageId] = useState(
    project.versions[0]?.pages[0]?.id ?? "",
  );
  const [showCover, setShowCover] = useState(true);

  const currentPage = versions
    .flatMap((v) => v.pages)
    .find((p) => p.id === selectedPageId);
  const coverGradient = getCoverGradient(selectedPageId);

  // Build the documents list that the sidebar needs — all org projects with pages
  const documents = org.projects.map((p) => ({
    id: p.id,
    name: p.name,
    versions: versions && p.id === project.id
      ? versions
      : p.versions,
  }));

  function handleAddPage() {
    const versionId = versions[0]?.id ?? "";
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

  function handleRenamePage(newName: string) {
    setVersions((prev) =>
      prev.map((v) => ({
        ...v,
        pages: v.pages.map((p) =>
          p.id === selectedPageId ? { ...p, name: newName } : p,
        ),
      })),
    );
  }

  return (
    <div className="flex h-full w-full bg-white dark:bg-[#0a0a0b]">
      {/* ── Unified Sidebar ──────────────────────────────────────────────── */}
      <Sidebar
        orgs={[{ id: org.id, name: org.name }]}
        currentOrgId={org.id}
        orgId={org.id}
        documents={documents}
        currentDocId={project.id}
        currentPageId={selectedPageId}
        onPageSelect={setSelectedPageId}
        onAddPage={handleAddPage}
        userName="victor"
        userDisplayName="Victor"
      />

      {/* ── Main scrollable area ─────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        {/* Cover */}
        {showCover ? (
          <div
            className={`group relative h-52 w-full bg-linear-to-br ${coverGradient}`}
          >
            <button
              type="button"
              onClick={() => setShowCover(false)}
              className="absolute bottom-4 right-4 rounded-md bg-black/25 px-3 py-1.5 text-xs text-white/80 opacity-0 backdrop-blur-sm transition-opacity hover:text-white group-hover:opacity-100"
            >
              Remover capa
            </button>
          </div>
        ) : (
          <div className="h-8" />
        )}

        {/* Title area */}
        <div className="mx-auto max-w-180 px-24 pb-2 pt-10">
          {!showCover && (
            <button
              type="button"
              onClick={() => setShowCover(true)}
              className="mb-3 flex items-center gap-1.5 text-xs text-gray-300 transition-colors hover:text-gray-400 dark:text-white/15 dark:hover:text-white/30"
            >
              <ImageIcon className="size-3.5" />
              Adicionar capa
            </button>
          )}

          <input
            key={selectedPageId}
            defaultValue={currentPage?.name ?? ""}
            onChange={(e) => handleRenamePage(e.target.value)}
            placeholder="Sem título"
            className="w-full bg-transparent text-[40px] font-bold leading-tight text-gray-900 outline-none placeholder-gray-200 dark:text-white dark:placeholder-white/15"
          />
        </div>

        {/* Block editor */}
        <div className="mx-auto max-w-180 pb-48">
          <EditorManagerProvider key={selectedPageId}>
            <Editor />
          </EditorManagerProvider>
        </div>
      </main>

      {/* ── Floating action bar ──────────────────────────────────────────── */}
      <EditorFloatingBar collaborators={["jose", "teresa", "bruno"]} />
    </div>
  );
}
