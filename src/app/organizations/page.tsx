"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import { ArrowRightIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react";
import { organizations, type Organization } from "@/lib/mock-data";

type Org = Organization;

// ─── Row ───────────────────────────────────────────────────────────────────────
function OrgRow({ org, index }: { org: Org; index: number }) {
  const totalRoutes = org.projects.reduce(
    (projectTotal, project) =>
      projectTotal +
      project.versions.reduce(
        (versionTotal, version) =>
          versionTotal +
          version.pages.reduce(
            (pageTotal, page) => pageTotal + page.routes.length,
            0,
          ),
        0,
      ),
    0,
  );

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

// ─── Create modal ──────────────────────────────────────────────────────────────
function CreateOrgModal({
  onCreate,
  onClose,
}: {
  onCreate: (org: Org) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    onCreate({
      id: `org-${slug}-${Date.now()}`,
      name: name.trim(),
      slug,
      description: description.trim(),
      projects: [],
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 6 }}
        transition={{ duration: 0.15 }}
        className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#141415] p-6 shadow-2xl mx-4"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[15px] font-medium text-white">Nova organização</h2>
          <button type="button" onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors">
            <XIcon className="size-4" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-[11px] text-white/30 mb-1.5 uppercase tracking-wider">Nome</label>
            <input
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Minha Organização"
              className="w-full rounded-lg border border-white/8 bg-white/4 px-3 py-2.5 text-[13px] text-white placeholder-white/20 outline-none focus:border-white/15 transition-colors"
            />
          </div>
          <div>
            <label className="block text-[11px] text-white/30 mb-1.5 uppercase tracking-wider">Descrição</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Opcional"
              className="w-full rounded-lg border border-white/8 bg-white/4 px-3 py-2.5 text-[13px] text-white placeholder-white/20 outline-none focus:border-white/15 transition-colors"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-[12px] text-white/40 hover:text-white/70 transition-colors">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-4 py-2 rounded-lg text-[12px] font-medium bg-white text-black hover:opacity-90 transition-opacity disabled:opacity-30"
            >
              Criar
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function OrganizationsPage() {
  const [orgs, setOrgs] = useState<Org[]>(organizations);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = orgs.filter(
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
      <AnimatePresence>
        {creating && (
          <CreateOrgModal
            onClose={() => setCreating(false)}
            onCreate={(org) => {
              setOrgs((prev) => [...prev, org]);
              setCreating(false);
            }}
          />
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-md px-4 py-24 lg:py-32">
        {/* ── Header ──────────────────────────────────────────────────────────── */}
        <div data-entry className="mb-8 opacity-0 flex items-start justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/20">
              Workspace
            </p>
            <h1 className="mt-3 text-2xl font-light tracking-tight text-white">
              Qual organização?
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="mt-4 flex items-center gap-1.5 rounded-lg border border-white/8 bg-white/4 px-3 py-2 text-[12px] text-white/50 hover:text-white/80 hover:bg-white/6 transition-colors"
          >
            <PlusIcon className="size-3.5" />
            Nova
          </button>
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
            ) : query ? (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-4 py-8 text-center text-sm text-white/25"
              >
                Nenhuma organização encontrada.
              </motion.p>
            ) : (
              <motion.button
                key="create-first"
                type="button"
                onClick={() => setCreating(true)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-8 text-[13px] text-white/25 hover:text-white/50 hover:border-white/20 transition-colors"
              >
                <PlusIcon className="size-4" />
                Criar primeira organização
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* ── Footer count ────────────────────────────────────────────────────── */}
        <div data-entry className="mt-6 opacity-0">
          <p className="font-mono text-[11px] text-white/15">
            {filtered.length === orgs.length
              ? `${orgs.length} organizações`
              : `${filtered.length} de ${orgs.length}`}
          </p>
        </div>
      </div>
    </div>
  );
}
