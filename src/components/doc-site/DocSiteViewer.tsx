"use client";

import { ListIcon } from "lucide-react";
import { useState } from "react";
import { useDocSite } from "@/contexts/DocSiteContext";
import { DocBlockRenderer } from "./DocBlockRenderer";
import { DocFooter } from "./DocFooter";
import { DocHeader } from "./DocHeader";
import { DocNavbar } from "./DocNavbar";
import { DocOnThisPage } from "./DocOnThisPage";

export function DocSiteViewer() {
  const { published, draft } = useDocSite();
  const config = published ?? draft;

  const [selectedPageId, setSelectedPageId] = useState<string | null>(
    () => config.navbar[0]?.pages[0]?.id ?? null,
  );
  const [tocOpen, setTocOpen] = useState(false);

  const allPages = config.navbar.flatMap((s) => s.pages);
  const activeNavPage = allPages.find((p) => p.id === selectedPageId);
  const activeSection = config.navbar.find((s) =>
    s.pages.some((p) => p.id === selectedPageId),
  );
  const activePage = selectedPageId ? config.pages[selectedPageId] : null;

  const idx = allPages.findIndex((p) => p.id === selectedPageId);
  const prev = allPages[idx - 1];
  const next = allPages[idx + 1];

  // Not published yet — show friendly message
  if (!published) {
    return (
      <div className="flex h-screen flex-col overflow-hidden bg-white dark:bg-[#0a0a0b]">
        <DocHeader config={config} mode="viewer" />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mb-4 text-4xl">📄</div>
            <p className="text-xl font-semibold text-gray-900 dark:text-white">
              Nenhuma versão publicada
            </p>
            <p className="mt-2 text-sm text-gray-400 dark:text-white/40">
              Volte ao editor e clique em{" "}
              <span className="font-medium text-emerald-400">Publicar</span>{" "}
              para ver a documentação aqui.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white dark:bg-[#0a0a0b]">
      {/* Header — same as editor, viewer mode */}
      <DocHeader config={config} mode="viewer" />

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left navbar */}
        <DocNavbar
          config={config}
          mode="viewer"
          selectedPageId={selectedPageId}
          onSelectPage={setSelectedPageId}
        />

        {/* Main content */}
        <main className="relative flex flex-1 overflow-hidden">
          {/* Scrollable content column */}
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-2xl px-8 py-10">
              {/* Breadcrumb */}
              {activeSection && activeNavPage && (
                <div className="mb-4 flex items-center gap-1.5 text-xs text-gray-400 dark:text-white/30">
                  <span>{activeSection.title}</span>
                  <span>/</span>
                  <span className="text-gray-600 dark:text-white/50">{activeNavPage.title}</span>
                </div>
              )}

              {/* Page title */}
              {activePage && (
                <h1 className="mb-8 text-4xl font-bold leading-tight text-gray-900 dark:text-white">
                  {activePage.title}
                </h1>
              )}

              {/* Content */}
              {activePage ? (
                <DocBlockRenderer blocks={activePage.blocks} />
              ) : (
                <p className="text-gray-300 dark:text-white/30">Página não encontrada.</p>
              )}

              {/* Prev / Next navigation */}
              {activePage && (
                <div className="mt-12 flex justify-between border-t border-gray-200 dark:border-white/6 pt-6">
                  {prev ? (
                    <button
                      type="button"
                      onClick={() => setSelectedPageId(prev.id)}
                      className="flex flex-col items-start rounded-xl border border-gray-200 dark:border-white/10 px-4 py-3 text-sm transition-colors hover:border-gray-300 dark:hover:border-white/20"
                    >
                      <span className="mb-0.5 text-xs text-gray-400 dark:text-white/30">
                        Anterior
                      </span>
                      <span className="text-gray-700 dark:text-white/75">← {prev.title}</span>
                    </button>
                  ) : (
                    <div />
                  )}
                  {next ? (
                    <button
                      type="button"
                      onClick={() => setSelectedPageId(next.id)}
                      className="flex flex-col items-end rounded-xl border border-gray-200 dark:border-white/10 px-4 py-3 text-sm transition-colors hover:border-gray-300 dark:hover:border-white/20"
                    >
                      <span className="mb-0.5 text-xs text-gray-400 dark:text-white/30">
                        Próximo
                      </span>
                      <span className="text-gray-700 dark:text-white/75">{next.title} →</span>
                    </button>
                  ) : (
                    <div />
                  )}
                </div>
              )}
            </div>

            {/* Footer — scrolls with content */}
            <DocFooter
              config={config.footer}
              siteLogoText={config.logoText}
              mode="viewer"
            />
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
                    : "border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/4 text-gray-400 dark:text-white/40 hover:border-gray-300 dark:hover:border-white/20 hover:text-gray-600 dark:hover:text-white/70"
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
    </div>
  );
}
