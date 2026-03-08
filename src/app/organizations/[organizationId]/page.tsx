"use client";

import { use, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getOrganization, type Project } from "@/lib/mock-data";
import { createPageId, createVersionId } from "@/lib/field-utils";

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
  const totalRoutes = project.versions.reduce(
    (versionTotal, version) =>
      versionTotal +
      version.pages.reduce(
        (pageTotal, page) => pageTotal + page.routes.length,
        0,
      ),
    0,
  );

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
      <div className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium text-white">
          {project.name}
        </span>
        <span className="block truncate font-mono text-[11px] text-white/25">
          {project.baseUrl}
        </span>
      </div>

      <span className="hidden font-mono text-xs text-white/20 transition-opacity duration-200 group-hover:opacity-100 sm:block sm:opacity-0">
        {totalRoutes}r · {project.environment}
      </span>

      <ArrowRightIcon className="size-3.5 shrink-0 text-white/15 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-white/50" />
    </motion.a>
  );
}

// ─── Create modal ──────────────────────────────────────────────────────────────
function CreateProjectModal({
  onCreate,
  onClose,
}: {
  onCreate: (project: Project) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [baseUrl, setBaseUrl] = useState("https://");
  const [description, setDescription] = useState("");
  const [environment, setEnvironment] = useState<"Sandbox" | "Production">("Sandbox");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function submit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    onCreate({
      id: `proj-${slug}-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      environment,
      updatedAt: new Date().toISOString().slice(0, 10),
      baseUrl: baseUrl.trim() || "https://api.example.com",
      versions: [
        {
          id: createVersionId(),
          name: "v1",
          pages: [
            {
              id: createPageId(),
              name: "API Reference",
              sections: [],
              routes: [],
            },
          ],
        },
      ],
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
          <h2 className="text-[15px] font-medium text-white">Novo projeto</h2>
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
              placeholder="Meu Projeto"
              className="w-full rounded-lg border border-white/8 bg-white/4 px-3 py-2.5 text-[13px] text-white placeholder-white/20 outline-none focus:border-white/15 transition-colors"
            />
          </div>
          <div>
            <label className="block text-[11px] text-white/30 mb-1.5 uppercase tracking-wider">Base URL</label>
            <input
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.exemplo.com"
              className="w-full rounded-lg border border-white/8 bg-white/4 px-3 py-2.5 text-[13px] text-white placeholder-white/20 outline-none focus:border-white/15 transition-colors font-mono"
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
          <div>
            <label className="block text-[11px] text-white/30 mb-1.5 uppercase tracking-wider">Ambiente</label>
            <div className="flex gap-2">
              {(["Sandbox", "Production"] as const).map((env) => (
                <button
                  key={env}
                  type="button"
                  onClick={() => setEnvironment(env)}
                  className={[
                    "flex-1 py-2 rounded-lg text-[12px] border transition-colors",
                    environment === env
                      ? env === "Production"
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                      : "text-white/30 border-white/8 hover:text-white/60",
                  ].join(" ")}
                >
                  {env}
                </button>
              ))}
            </div>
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
export default function OrganizationProjectsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = use(params);
  const organization = getOrganization(organizationId);

  if (!organization) notFound();

  return <ProjectsView organization={organization} />;
}

function ProjectsView({
  organization,
}: {
  organization: NonNullable<ReturnType<typeof getOrganization>>;
}) {
  const [projects, setProjects] = useState<Project[]>(organization.projects);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = projects.filter(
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
      <AnimatePresence>
        {creating && (
          <CreateProjectModal
            onClose={() => setCreating(false)}
            onCreate={(project) => {
              setProjects((prev) => [...prev, project]);
              setCreating(false);
            }}
          />
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-md px-4 py-24 lg:py-32">
        {/* ── Back ──────────────────────────────────────────────────────────── */}
        <div data-entry className="mb-10 opacity-0">
          <Link
            href="/organizations"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/20 transition-colors duration-150 hover:text-white/40"
          >
            <ArrowLeftIcon className="size-3" />
            Organizações
          </Link>
        </div>

        {/* ── Header ──────────────────────────────────────────────────────────── */}
        <div data-entry className="mb-8 opacity-0 flex items-start justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/20">
              {organization.slug}
            </p>
            <h1 className="mt-3 text-2xl font-light tracking-tight text-white">
              Qual projeto?
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="mt-4 flex items-center gap-1.5 rounded-lg border border-white/8 bg-white/4 px-3 py-2 text-[12px] text-white/50 hover:text-white/80 hover:bg-white/6 transition-colors"
          >
            <PlusIcon className="size-3.5" />
            Novo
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
            ) : query ? (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-4 py-8 text-center text-sm text-white/25"
              >
                Nenhum projeto encontrado.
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
                Criar primeiro projeto
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* ── Footer count ────────────────────────────────────────────────────── */}
        <div data-entry className="mt-6 opacity-0">
          <p className="font-mono text-[11px] text-white/15">
            {filtered.length === projects.length
              ? `${projects.length} projetos`
              : `${filtered.length} de ${projects.length}`}
          </p>
        </div>
      </div>
    </div>
  );
}
