"use client";

import { useState, useRef, useEffect } from "react";
import { Search, Command, BookOpen, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Documents, Pages } from "@/generated/prisma/client";

interface SearchResult {
  type: "document" | "page";
  docId: string;
  title: string;
  subtitle: string;
}

function buildSearchIndex(
  documents: (Documents & { pages?: Pages[] })[],
): SearchResult[] {
  const results: SearchResult[] = [];
  for (const doc of documents) {
    results.push({
      type: "document",
      docId: doc.id,
      title: doc.name,
      subtitle: doc.domain ?? doc.subdomain ?? "",
    });
    for (const page of doc.pages ?? []) {
      results.push({
        type: "page",
        docId: doc.id,
        title: page.title,
        subtitle: doc.name,
      });
    }
  }
  return results;
}

interface SearchBarProps {
  className?: string;
  documents?: (Documents & { pages?: Pages[] })[];
  onSelectDoc?: (id: string) => void;
}

export function SearchBar({
  className,
  documents = [],
  onSelectDoc,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const searchIndex = buildSearchIndex(documents);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = query.trim()
    ? searchIndex
        .filter(
          (d) =>
            d.title.toLowerCase().includes(query.toLowerCase()) ||
            d.subtitle.toLowerCase().includes(query.toLowerCase()),
        )
        .slice(0, 8)
    : [];

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const select = (result: SearchResult) => {
    onSelectDoc?.(result.docId);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex])
      select(results[activeIndex]);
    else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className="flex items-center gap-2 bg-secondary border border-border rounded px-2.5 py-1.5 text-xs text-muted-foreground focus-within:border-primary/40 transition-colors">
        <Search size={12} className="shrink-0" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search docs, pages..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className="bg-transparent outline-none w-full placeholder:text-muted-foreground text-foreground min-w-0"
        />
        <div className="flex items-center gap-0.5 shrink-0">
          <kbd className="bg-muted rounded px-1 py-0.5 text-[10px] font-mono text-muted-foreground flex items-center gap-0.5">
            <Command size={8} />K
          </kbd>
        </div>
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded shadow-xl z-50 overflow-hidden">
          <div className="py-1 max-h-64 overflow-y-auto">
            {results.map((item, i) => (
              <button
                key={`${item.docId}-${item.title}-${i}`}
                onMouseDown={() => select(item)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors",
                  i === activeIndex ? "bg-accent/20" : "hover:bg-secondary",
                )}
              >
                {item.type === "document" ? (
                  <BookOpen size={11} className="text-primary shrink-0" />
                ) : (
                  <FileText
                    size={11}
                    className="text-muted-foreground shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-foreground truncate">
                    {item.title}
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate font-mono">
                    {item.subtitle}
                  </div>
                </div>
                <span
                  className={cn(
                    "text-[10px] font-mono shrink-0",
                    item.type === "document"
                      ? "text-primary"
                      : "text-muted-foreground",
                  )}
                >
                  {item.type}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
