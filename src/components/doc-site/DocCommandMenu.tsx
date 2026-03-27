"use client";

import { Dialog } from "@base-ui-components/react/dialog";
import { SearchIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DocSiteConfig } from "@/lib/doc-site-types";

interface SearchResult {
  id: string;
  type: "page" | "tab" | "footer-link";
  label: string;
  breadcrumb?: string;
  onSelect: () => void;
}

interface DocCommandMenuProps {
  config: DocSiteConfig;
  onSelectPage: (pageId: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function DocCommandMenu({
  config,
  onSelectPage,
  open: openProp,
  onOpenChange,
}: DocCommandMenuProps) {
  const [openInternal, setOpenInternal] = useState(false);
  const open = openProp ?? openInternal;
  const setOpen = (v: boolean) => {
    setOpenInternal(v);
    onOpenChange?.(v);
  };
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cmd+K / Ctrl+K to open
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Reset state on open
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.toLowerCase().trim();

    const pages: SearchResult[] = config.navbar.flatMap((section) =>
      section.pages
        .filter((p) => !q || p.title.toLowerCase().includes(q))
        .map((p) => ({
          id: `page-${p.id}`,
          type: "page" as const,
          label: p.title,
          breadcrumb: section.title,
          onSelect: () => {
            onSelectPage(p.id);
            setOpen(false);
          },
        })),
    );

    const tabs: SearchResult[] = config.header.tabs
      .filter((t) => !q || t.label.toLowerCase().includes(q))
      .map((t) => ({
        id: `tab-${t.id}`,
        type: "tab" as const,
        label: t.label,
        breadcrumb: "Abas",
        onSelect: () => setOpen(false),
      }));

    return [...pages, ...tabs];
  }, [query, config, onSelectPage]);

  // Keyboard navigation
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[activeIndex]?.onSelect();
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm dark:bg-black/60" />
        <Dialog.Popup className="fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2 rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1c1e] shadow-2xl">
          {/* Search input */}
          <div className="flex items-center gap-3 border-b border-gray-100 dark:border-white/[0.06] px-4 py-3">
            <SearchIcon className="size-4 shrink-0 text-gray-400 dark:text-white/30" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Buscar páginas, abas..."
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white outline-none placeholder-gray-400 dark:placeholder-white/30"
            />
            <kbd className="hidden rounded border border-gray-200 dark:border-white/10 px-1.5 py-0.5 text-[10px] text-gray-400 dark:text-white/30 sm:block">
              Esc
            </kbd>
          </div>

          {/* Results */}
          <div className="max-h-80 overflow-y-auto py-2">
            {results.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-gray-400 dark:text-white/30">
                Nenhum resultado encontrado
              </p>
            ) : (
              results.map((result, i) => (
                <button
                  key={result.id}
                  type="button"
                  onClick={result.onSelect}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                    i === activeIndex
                      ? "bg-gray-100 dark:bg-white/[0.06]"
                      : "hover:bg-gray-50 dark:hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex flex-1 items-center gap-2 min-w-0">
                    <span className="truncate text-sm text-gray-900 dark:text-white">
                      {result.label}
                    </span>
                    {result.breadcrumb && (
                      <span className="shrink-0 text-xs text-gray-400 dark:text-white/30">
                        {result.breadcrumb}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium text-gray-400 dark:text-white/30 border border-gray-200 dark:border-white/10">
                    {result.type === "page" ? "Página" : "Aba"}
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Footer hint */}
          <div className="flex items-center gap-3 border-t border-gray-100 dark:border-white/[0.06] px-4 py-2">
            <span className="text-[10px] text-gray-400 dark:text-white/25">
              ↑↓ navegar
            </span>
            <span className="text-[10px] text-gray-400 dark:text-white/25">
              ↵ selecionar
            </span>
            <span className="text-[10px] text-gray-400 dark:text-white/25">
              Esc fechar
            </span>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
