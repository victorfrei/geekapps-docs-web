"use client";

import { PlusIcon, SearchIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { notFound } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";
import { FloatingBar } from "@/components/dashboard/FloatingBar";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { useSidebar } from "@/contexts/SidebarManager";
import { createPageId, createVersionId } from "@/lib/field-utils";
import { getOrganization, organizations, type Project } from "@/lib/mock-data";

// ─── Shared style tokens ────────────────────────────────────────────────────────
const INPUT =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:border-white/8 dark:bg-white/4 dark:text-white dark:placeholder-white/20 dark:focus:border-white/15 dark:focus:ring-0";
const LABEL =
  "mb-1.5 block text-[11px] uppercase tracking-wider text-gray-400 dark:text-white/30";

// ─── Create project modal ───────────────────────────────────────────────────────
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
  const [environment, setEnvironment] = useState<"Sandbox" | "Production">(
    "Sandbox",
  );
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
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
      <button
        type="button"
        aria-label="Fechar modal"
        className="absolute inset-0 bg-black/20 backdrop-blur-sm dark:bg-black/50"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 4 }}
        transition={{ duration: 0.15 }}
        className="relative mx-4 w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-[#141415]"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-gray-900 dark:text-white">
            Novo documento
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 transition-colors hover:text-gray-600 dark:text-white/30 dark:hover:text-white/70"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label htmlFor="proj-name" className={LABEL}>
              Nome
            </label>
            <input
              id="proj-name"
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Meu Documento"
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor="proj-url" className={LABEL}>
              Base URL
            </label>
            <input
              id="proj-url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.exemplo.com"
              className={`${INPUT} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="proj-desc" className={LABEL}>
              Descrição
            </label>
            <input
              id="proj-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Opcional"
              className={INPUT}
            />
          </div>

          <div>
            <span className={LABEL}>Ambiente</span>
            <div className="flex gap-2">
              {(["Sandbox", "Production"] as const).map((env) => (
                <button
                  key={env}
                  type="button"
                  onClick={() => setEnvironment(env)}
                  className={[
                    "flex-1 rounded-lg border py-2 text-[12px] transition-colors",
                    environment === env
                      ? env === "Production"
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400"
                      : "border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600 dark:border-white/8 dark:text-white/30 dark:hover:text-white/60",
                  ].join(" ")}
                >
                  {env}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-[12px] text-gray-400 transition-colors hover:text-gray-600 dark:text-white/30 dark:hover:text-white/60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-[12px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-30"
            >
              Criar
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Page shell (resolves async params) ────────────────────────────────────────
export default function OrganizationProjectsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = use(params);
  const organization = getOrganization(organizationId);
  if (!organization) notFound();
  return <ProjectsView orgId={organizationId} />;
}

// ─── Inner view (uses client state) ────────────────────────────────────────────
function ProjectsView({ orgId }: { orgId: string }) {
  const org = getOrganization(orgId)
  if (!org) notFound();
  const [projects, setProjects] = useState<Project[]>(org.projects);
  const { setSelectedOrgId } = useSidebar();
  useEffect(() => { setSelectedOrgId(orgId); }, [orgId, setSelectedOrgId]);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.environment.toLowerCase().includes(query.toLowerCase()) ||
      p.baseUrl.toLowerCase().includes(query.toLowerCase()),
  );

  // Build documents list for the sidebar (keep projects in sync with local state)
  const sidebarDocuments = projects.map((p) => ({
    id: p.id,
    name: p.name,
    versions: p.versions,
  }));

  return (
    <div className="flex min-h-screen bg-white dark:bg-[#0a0a0b]">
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

      {/* Unified sidebar with this org's documents */}
      <Sidebar
        orgs={organizations}
        currentOrgId={orgId}
        orgId={orgId}
        documents={sidebarDocuments}
        onAddDocument={() => setCreating(true)}
      />

      <main className="flex-1 overflow-y-auto pb-28">
        <div className="mx-auto max-w-4xl px-10 py-8">
          {/* ── Header ──────────────────────────────────────────────────────── */}
          <header className="mb-8 flex items-start justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gray-400 dark:text-white/25">
                {org.slug}
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {org.name}
              </h1>
              {org.description && (
                <p className="mt-1 text-sm text-gray-400 dark:text-white/30">
                  {org.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-400 dark:hover:bg-indigo-500/20"
              >
                Upgrade
              </button>
              <button
                type="button"
                onClick={() => setCreating(true)}
                title="Novo documento"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <PlusIcon className="size-4" />
              </button>
            </div>
          </header>

          {/* ── Search ──────────────────────────────────────────────────────── */}
          <div className="relative mb-8">
            <SearchIcon className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gray-400 dark:text-white/25" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar documento..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:border-white/8 dark:bg-white/3 dark:text-white dark:placeholder-white/20 dark:focus:border-white/15 dark:focus:ring-0"
            />
          </div>

          {/* ── Documents list ───────────────────────────────────────────────── */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                Documentos
              </h2>
              {filtered.length > 0 && (
                <span className="text-[11px] text-gray-400 dark:text-white/25">
                  {filtered.length === projects.length
                    ? `${projects.length} documento${projects.length !== 1 ? "s" : ""}`
                    : `${filtered.length} de ${projects.length}`}
                </span>
              )}
            </div>

            <AnimatePresence mode="popLayout">
              {filtered.length > 0 ? (
                <motion.div
                  key="list"
                  layout
                  className="divide-y divide-gray-100 rounded-xl border border-gray-200 dark:divide-white/6 dark:border-white/8"
                >
                  {filtered.map((project, i) => (
                    <motion.div
                      key={project.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, delay: i * 0.03 }}
                    >
                      <ProjectCard
                        project={project}
                        orgId={orgId}
                        index={i}
                        listMode
                      />
                    </motion.div>
                  ))}
                </motion.div>
              ) : query ? (
                <motion.p
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-8 text-center text-sm text-gray-400 dark:text-white/25"
                >
                  Nenhum documento encontrado.
                </motion.p>
              ) : (
                <motion.div
                  key="empty-create"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-200 py-12 dark:border-white/8"
                >
                  <p className="text-sm text-gray-400 dark:text-white/25">
                    Nenhum documento ainda.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                  >
                    Criar primeiro documento
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      <FloatingBar />
    </div>
  );
}
