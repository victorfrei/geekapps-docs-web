"use client";

import {
  ChevronRight,
  FileTextIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { ChecklistItem } from "@/components/dashboard/ChecklistItem";
import { useSidebar } from "@/contexts/SidebarManager";
import {
  type Organization,
  organizations as allOrgs,
  getOrganization,
} from "@/lib/mock-data";
import { notFound, useParams } from "next/navigation";
import Avatar from "@/components/Avatar";

// ─── Shared input / label classes ──────────────────────────────────────────────
const INPUT =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:border-white/8 dark:bg-white/4 dark:text-white dark:placeholder-white/20 dark:focus:border-white/15 dark:focus:ring-0";
const LABEL =
  "mb-1.5 block text-[11px] uppercase tracking-wider text-gray-400 dark:text-white/30";

// ─── Create org modal ──────────────────────────────────────────────────────────
function CreateOrgModal({
  onCreate,
  onClose,
}: {
  onCreate: (org: Organization) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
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
            Nova organização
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
            <label htmlFor="org-name" className={LABEL}>
              Nome
            </label>
            <input
              id="org-name"
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Minha Organização"
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor="org-desc" className={LABEL}>
              Descrição
            </label>
            <input
              id="org-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Opcional"
              className={INPUT}
            />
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

// ─── ENV badge ─────────────────────────────────────────────────────────────────
const ENV_STYLE = {
  Production: "bg-emerald-100 text-emerald-700",
  Sandbox: "bg-amber-100 text-amber-700",
} as const;

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function OrganizationsPage() {
  const [orgs, setOrgs] = useState(allOrgs);
  const [creatingOrg, setCreatingOrg] = useState(false);
  const [showGetStarted, setShowGetStarted] = useState(true);
  const [query, setQuery] = useState("");

  const { organizationId } = useParams() as { organizationId: string };

  const organization = getOrganization(organizationId);

  if (!organization) {
    return notFound();
  }

  // Docs from the selected org only (or all orgs if none selected)
  const visibleOrg = organization.id
    ? orgs.find((o) => o.id === organization.id)
    : null;
  const allDocs = (visibleOrg ? [visibleOrg] : orgs).flatMap((org) =>
    org.projects.map((proj) => ({ ...proj, orgId: org.id, orgName: org.name })),
  );

  const filteredDocs = allDocs.filter(
    (d) =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.orgName.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0b]">
      <div className="top-0 left-0 bg-background w-screen h-16 z-42 flex justify-between py-2 px-6">
        <div></div>
        <Avatar
          name="Victor Freire"
          menuDisplayName="Victor"
          menuEmail="vic.frei2@gmail.com"
        />
      </div>

      <AnimatePresence>
        {creatingOrg && (
          <CreateOrgModal
            onClose={() => setCreatingOrg(false)}
            onCreate={(org) => {
              setOrgs((prev) => [...prev, org]);
              setCreatingOrg(false);
            }}
          />
        )}
      </AnimatePresence>

      <main className="flex-1 overflow-y-auto pb-28">
        <div className="mx-auto max-w-4xl px-10 py-8">
          {/* ── Header ─────────────────────────────────────────────────────── */}
          <header className="mb-8 flex items-center justify-between">
            <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              <span aria-hidden>🌤️</span>
              <span>Bom dia, Victor Freire</span>
            </h1>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-400 dark:hover:bg-indigo-500/20"
              >
                Upgrade
              </button>
              <button
                type="button"
                onClick={() => setCreatingOrg(true)}
                title="Nova organização"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <PlusIcon className="size-4" />
              </button>
            </div>
          </header>

          {/* ── Search ─────────────────────────────────────────────────────── */}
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

          {/* ── Get started ────────────────────────────────────────────────── */}
          <AnimatePresence>
            {showGetStarted && !query && (
              <motion.section
                key="get-started"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="mb-10 overflow-hidden"
              >
                <div className="mb-3 flex items-center gap-3">
                  <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Primeiros passos
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowGetStarted(false)}
                    className="rounded-md border border-gray-200 px-2.5 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-50 dark:border-white/8 dark:text-white/30 dark:hover:bg-white/5"
                  >
                    Não mostrar novamente
                  </button>
                </div>
                <div className="space-y-0.5">
                  <ChecklistItem>Crie seu primeiro documento</ChecklistItem>
                  <ChecklistItem>
                    Convide sua equipe para colaborar
                  </ChecklistItem>
                  <ChecklistItem>Publique sua documentação</ChecklistItem>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* ── Documents ──────────────────────────────────────────────────── */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                Documentos
              </h2>
              <span className="text-[11px] text-gray-400 dark:text-white/25">
                {filteredDocs.length} documento
                {filteredDocs.length !== 1 ? "s" : ""}
              </span>
            </div>

            {filteredDocs.length > 0 ? (
              <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 dark:divide-white/6 dark:border-white/8">
                {filteredDocs.map((doc) => (
                  <Link
                    key={`${doc.orgId}-${doc.id}`}
                    href={`/${doc.orgId}/documents/${doc.id}`}
                    className="flex items-center gap-4 px-4 py-3 no-underline transition-colors hover:bg-gray-50 first:rounded-t-xl last:rounded-b-xl dark:hover:bg-white/3"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-500/10">
                      <FileTextIcon className="size-4 text-indigo-500 dark:text-indigo-400" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-gray-900 dark:text-white">
                        {doc.name}
                      </p>
                      <p className="truncate text-[11px] text-gray-400 dark:text-white/30">
                        {doc.orgName} · Atualizado em {doc.updatedAt}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${ENV_STYLE[doc.environment]}`}
                    >
                      {doc.environment}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-200 py-12 dark:border-white/8">
                <FileTextIcon className="size-8 text-gray-300 dark:text-white/15" />
                <p className="text-sm text-gray-400 dark:text-white/25">
                  {query
                    ? "Nenhum documento encontrado."
                    : "Nenhum documento ainda. Selecione uma organização na barra lateral."}
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
