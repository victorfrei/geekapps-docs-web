"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import { ArrowLeftIcon, ArrowRightIcon, SearchIcon } from "lucide-react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getOrganization } from "@/lib/mock-data";

type Project = ReturnType<typeof getOrganization>["projects"][0];

// ─── Row ───────────────────────────────────────────────────────────────────────
function ProjectRow({
  project,
  orgId,
  index,
}: {
  project: Project;
  orgId: string;
  index: number;
}) {
  return (
    <motion.a
      href={`/organizations/${orgId}/projects/${project.id}`}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className="group flex items-center gap-4 rounded-xl border border-transparent px-4 py-3.5 transition-colors duration-150 hover:border-white/[0.06] hover:bg-white/[0.03] lg:px-5"
    >
      {/* Name + env */}
      <div className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium text-white">
          {project.name}
        </span>
        <span className="block truncate font-mono text-[11px] text-white/25">
          {project.baseUrl}
        </span>
      </div>

      {/* Metadata on hover */}
      <span className="hidden font-mono text-xs text-white/20 transition-opacity duration-200 group-hover:opacity-100 sm:block sm:opacity-0">
        {project.routes.length}r · {project.environment}
      </span>

      <ArrowRightIcon className="size-3.5 shrink-0 text-white/15 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-white/50" />
    </motion.a>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default async function OrganizationProjectsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const organization = getOrganization(organizationId);

  if (!organization) notFound();

  // Client wrapper needed for search state — split into inner component
  return <ProjectsView organization={organization} />;
}

function ProjectsView({
  organization,
}: {
  organization: NonNullable<ReturnType<typeof getOrganization>>;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = organization.projects.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.environment.toLowerCase().includes(query.toLowerCase()),
  );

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
        {/* ── Back ──────────────────────────────────────────────────────────── */}
        <div data-entry className="mb-10 opacity-0">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/20 transition-colors duration-150 hover:text-white/40"
          >
            <ArrowLeftIcon className="size-3" />
            Organizações
          </Link>
        </div>

        {/* ── Header ──────────────────────────────────────────────────────────── */}
        <div data-entry className="mb-8 opacity-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/20">
            {organization.slug}
          </p>
          <h1 className="mt-3 text-2xl font-light tracking-tight text-white">
            Qual projeto?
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
            placeholder="Buscar projeto..."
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
              filtered.map((project, i) => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  orgId={organization.id}
                  index={i}
                />
              ))
            ) : (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-4 py-8 text-center text-sm text-white/25"
              >
                Nenhum projeto encontrado.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* ── Footer count ────────────────────────────────────────────────────── */}
        <div data-entry className="mt-6 opacity-0">
          <p className="font-mono text-[11px] text-white/15">
            {filtered.length === organization.projects.length
              ? `${organization.projects.length} projetos`
              : `${filtered.length} de ${organization.projects.length}`}
          </p>
        </div>
      </div>
    </div>
  );
}
