"use client";

/**
 * ProjectEditorShell — client wrapper that owns page-selection state.
 *
 * Responsibilities:
 *  1. Track the currently selected page (selectedPageId).
 *  2. Render PageNav (left) alongside the Editor (right).
 *  3. Key EditorManagerProvider by selectedPageId so each page gets a
 *     completely fresh editor state when the user switches pages — no
 *     shared block history between pages.
 *
 * Layout:
 *  <div flex-1 flex overflow-hidden>          ← fills space below top navbar
 *    <PageNav />                              ← w-52, fixed-width
 *    <main flex-1>                            ← remaining width
 *      <EditorManagerProvider key={pageId}>  ← remounts on page change
 *        <Editor />
 *      </EditorManagerProvider>
 *    </main>
 *  </div>
 */

import { useState } from "react";
import { PageNav } from "@/components/dashboard/PageNav";
import Editor from "@/components/Editor/Editor";
import { EditorManagerProvider } from "@/contexts/EditorManager";
import type { Project } from "@/lib/mock-data";

interface ProjectEditorShellProps {
  project: Project;
}

export function ProjectEditorShell({ project }: ProjectEditorShellProps) {
  const firstPageId = project.versions[0]?.pages[0]?.id ?? "";
  const [selectedPageId, setSelectedPageId] = useState(firstPageId);

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Page navigation sidebar */}
      <PageNav
        project={project}
        selectedPageId={selectedPageId}
        onSelectPage={setSelectedPageId}
      />

      {/* Editor — remounts fresh for each page via key */}
      <main className="flex-1 overflow-hidden">
        <EditorManagerProvider key={selectedPageId}>
          <Editor />
        </EditorManagerProvider>
      </main>
    </div>
  );
}
