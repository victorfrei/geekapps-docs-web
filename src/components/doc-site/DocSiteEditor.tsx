"use client";

import { CheckIcon, ListIcon } from "lucide-react";
import { useState } from "react";
import { useDocSite } from "@/contexts/DocSiteContext";
import { EditorManagerProvider } from "@/contexts/EditorManager";
import type { DocHeaderTab } from "@/lib/doc-site-types";
import Editor from "@/components/Editor/Editor";
import { DocCommandMenu } from "./DocCommandMenu";
import { DocEditorSync } from "./DocEditorSync";
import { DocFooter } from "./DocFooter";
import { DocHeader } from "./DocHeader";
import { DocNavbar } from "./DocNavbar";
import { DocOnThisPage } from "./DocOnThisPage";

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DocSiteEditor({
  organizationId,
  projectId,
}: {
  organizationId: string;
  projectId: string;
}) {
  const {
    draft,
    isSaving,
    lastSaved,
    publishState,
    selectedPageId,
    selectPage,
    updateLogo,
    updateHeader,
    addSection,
    removeSection,
    updateSection,
    addPage,
    removePage,
    updatePageMeta,
    reorderPages,
    addSubPage,
    reorderSubPages,
    updateFooter,
    publish,
  } = useDocSite();

  const [tocOpen, setTocOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  function handleSelectTab(tab: DocHeaderTab) {
    // Find first page in the section whose title matches the tab label (normalized)
    const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, "-");
    const tabSlug = normalize(tab.label);
    const section =
      draft.navbar.find((s) => normalize(s.title) === tabSlug) ??
      draft.navbar.find((s) => tab.href.includes(normalize(s.title))) ??
      draft.navbar[0];
    const pageId = section?.pages[0]?.id;
    if (pageId) selectPage(pageId);
  }

  const allNavPages = draft.navbar.flatMap((s) => s.pages);
  const activeNavPage = allNavPages.find((p) => p.id === selectedPageId);
  const activeSection = draft.navbar.find((s) =>
    s.pages.some((p) => p.id === selectedPageId),
  );
  const activePage = selectedPageId ? draft.pages[selectedPageId] : null;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white dark:bg-[#0a0a0b]">
      <DocCommandMenu
        config={draft}
        onSelectPage={selectPage}
        open={commandOpen}
        onOpenChange={setCommandOpen}
      />
      {/* ── Header — logo, tabs, login/CTA, save status, preview, publish ── */}
      <DocHeader
        config={draft}
        mode="editor"
        onUpdate={updateHeader}
        onLogoUpdate={updateLogo}
        onSelectTab={handleSelectTab}
        onPublish={publish}
        publishState={publishState}
        previewHref={`/preview/${organizationId}/${projectId}`}
      />

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left nav */}
        <DocNavbar
          config={draft}
          mode="editor"
          selectedPageId={selectedPageId}
          onSelectPage={selectPage}
          onAddSection={addSection}
          onRemoveSection={removeSection}
          onUpdateSection={updateSection}
          onAddPage={addPage}
          onRemovePage={removePage}
          onUpdatePageMeta={updatePageMeta}
          onReorderPages={reorderPages}
          onAddSubPage={addSubPage}
          onReorderSubPages={reorderSubPages}
          onSearchClick={() => setCommandOpen(true)}
        />

        {/* Main content */}
        <main className="relative flex flex-1 overflow-hidden bg-white dark:bg-[#0a0a0b]">
          {/* Editor column */}
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-4xl px-8 py-10">
              {/* Breadcrumb */}
              {activeSection && activeNavPage && (
                <div className="mb-5 flex items-center gap-1.5 px-22 text-xs text-gray-400 dark:text-white/30">
                  <span>{activeSection.title}</span>
                  <span>/</span>
                  <span className="text-gray-600 dark:text-white/55">
                    {activeNavPage.title}
                  </span>
                </div>
              )}

              {/* Page title input */}
              {activePage && (
                <input
                  key={`title-${selectedPageId}`}
                  defaultValue={activePage.title}
                  onBlur={(e) =>
                    selectedPageId &&
                    updatePageMeta(selectedPageId, { title: e.target.value })
                  }
                  placeholder="Título da página"
                  className="mb-8 w-full bg-transparent text-[2rem] px-22 font-bold leading-tight text-gray-900 dark:text-white outline-none placeholder-gray-200 dark:placeholder-white/20"
                />
              )}

              {/* Block editor */}
              {activePage && selectedPageId ? (
                <EditorManagerProvider
                  key={selectedPageId}
                  initialBlocks={activePage.blocks}
                >
                  <DocEditorSync pageId={selectedPageId} />
                  <Editor />
                </EditorManagerProvider>
              ) : (
                <div className="flex h-96 items-center justify-center">
                  <p className="text-gray-300 dark:text-white/20">
                    Selecione uma página no painel à esquerda
                  </p>
                </div>
              )}
            </div>

            {/* Footer — scrolls with editor content */}
            {activePage && selectedPageId && (
              <DocFooter
                config={draft.footer}
                siteLogoText={draft.logoText}
                mode="editor"
                onUpdate={updateFooter}
              />
            )}
          </div>

          {/* Floating ToC toggle */}
          {activePage && (
            <div className="absolute right-4 top-4 z-30">
              <button
                type="button"
                onClick={() => setTocOpen((o) => !o)}
                title="Nesta página"
                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                  tocOpen
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                    : "border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.04] text-gray-400 dark:text-white/40 hover:border-gray-300 dark:hover:border-white/20 hover:text-gray-600 dark:hover:text-white/70"
                }`}
              >
                <ListIcon className="size-4" />
              </button>

              {tocOpen && (
                <div className="absolute right-0 top-10 w-52 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#141415] px-4 py-4 shadow-2xl">
                  <DocOnThisPage blocks={activePage.blocks} />
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Save status pill — fixed, doesn't affect layout */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-50">
        <span className="flex items-center gap-1.5 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1c1e] px-3 py-1.5 text-xs text-gray-400 dark:text-white/40 shadow-lg">
          {isSaving ? (
            "Salvando…"
          ) : lastSaved ? (
            <>
              <CheckIcon className="size-3 text-emerald-500" />
              Salvo às {fmtTime(lastSaved)}
            </>
          ) : null}
        </span>
      </div>
    </div>
  );
}
