"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import { ArrowRightIcon, SearchIcon } from "lucide-react";
import { organizations } from "@/lib/mock-data";

type Org = (typeof organizations)[0];

// ─── Row ───────────────────────────────────────────────────────────────────────
function OrgRow({ org, index }: { org: Org; index: number }) {
  const totalRoutes = org.projects.reduce((n, p) => n + p.routes.length, 0);

  return (
    <motion.a
      href={`/organizations/${org.id}`}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className="group flex items-center gap-4 rounded-xl border border-transparent px-4 py-3.5 transition-colors duration-150 hover:border-white/[0.06] hover:bg-white/[0.03] lg:px-5"
    >
      {/* Name */}
      <span className="flex-1 truncate text-[15px] font-medium text-white">
        {org.name}
      </span>

      {/* Metadata — only on hover, desktop */}
      <span className="hidden font-mono text-xs text-white/20 transition-opacity duration-200 group-hover:opacity-100 sm:block sm:opacity-0">
        {org.projects.length}p · {totalRoutes}r
      </span>

      <ArrowRightIcon className="size-3.5 shrink-0 text-white/15 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-white/50" />
    </motion.a>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function Home() {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = organizations.filter(
    (o) =>
      o.name.toLowerCase().includes(query.toLowerCase()) ||
      o.slug.toLowerCase().includes(query.toLowerCase()),
  );

  // Focus search on mount + keyboard shortcut
  useEffect(() => {
    inputRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Entry animation
  useEffect(() => {
    gsap.fromTo(
      "[data-entry]",
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" },
    );
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0b] antialiased">
      <div className="mx-auto max-w-md px-4 py-24 lg:py-32">
        {/* ── Header ──────────────────────────────────────────────────────────── */}
        <div data-entry className="mb-8 opacity-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/20">
            Workspace
          </p>
          <h1 className="mt-3 text-2xl font-light tracking-tight text-white">
            Qual organização?
          </h1>
        </div>

        {/* ── Search ──────────────────────────────────────────────────────────── */}
        <div data-entry className="relative mb-2 opacity-0">
          <SearchIcon className="absolute left-4 top-1/2 size-3.5 -translate-y-1/2 text-white/20" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar organização..."
            className="w-full rounded-xl border border-white/[0.07] bg-white/[0.03] py-3 pl-10 pr-14 text-sm text-white placeholder-white/20 outline-none transition-colors duration-150 focus:border-white/[0.12] focus:bg-white/[0.05]"
          />
          <kbd className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md border border-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] text-white/15">
            ⌘K
          </kbd>
        </div>

        {/* ── List ────────────────────────────────────────────────────────────── */}
        <div data-entry className="-mx-4 opacity-0 lg:-mx-5">
          <AnimatePresence mode="popLayout">
            {filtered.length > 0 ? (
              filtered.map((org, i) => (
                <OrgRow key={org.id} org={org} index={i} />
              ))
            ) : (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-4 py-8 text-center text-sm text-white/25"
              >
                Nenhuma organização encontrada.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* ── Footer count ────────────────────────────────────────────────────── */}
        <div data-entry className="mt-6 opacity-0">
          <p className="font-mono text-[11px] text-white/15">
            {filtered.length === organizations.length
              ? `${organizations.length} organizações`
              : `${filtered.length} de ${organizations.length}`}
          </p>
        </div>
      </div>
    </div>
  );
}
