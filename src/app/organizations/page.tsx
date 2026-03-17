"use client";

import {
  BookmarkIcon,
  FolderIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { ChecklistItem } from "@/components/dashboard/ChecklistItem";
import { CreateCard } from "@/components/dashboard/CreateCard";
import { FloatingBar } from "@/components/dashboard/FloatingBar";
import { OrgCard } from "@/components/dashboard/OrgCard";
import { SectionHeading } from "@/components/dashboard/SectionHeading";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { SpaceCard } from "@/components/dashboard/SpaceCard";
import { type Organization, organizations } from "@/lib/mock-data";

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

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function OrganizationsPage() {
  const [orgs, setOrgs] = useState<Organization[]>(organizations);
  const [creating, setCreating] = useState(false);
  const [showGetStarted, setShowGetStarted] = useState(true);

  return (
    <div className="flex min-h-screen bg-white dark:bg-[#0a0a0b]">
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

      <Sidebar />

      <main className="ml-12 flex-1 overflow-y-auto pb-28">
        <div className="mx-auto max-w-5xl px-10 py-8">
          {/* ── Header ─────────────────────────────────────────────────────── */}
          <header className="mb-8 flex items-center justify-between">
            <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              <span aria-hidden>🌤️</span>
              <span>Bom dia, Sam Lee</span>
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
                onClick={() => setCreating(true)}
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
              placeholder="What are you looking for?"
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:border-white/8 dark:bg-white/[0.03] dark:text-white dark:placeholder-white/20 dark:focus:border-white/15 dark:focus:ring-0"
            />
          </div>

          {/* ── Get started ────────────────────────────────────────────────── */}
          <AnimatePresence>
            {showGetStarted && (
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
                    Get started
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowGetStarted(false)}
                    className="rounded-md border border-gray-200 px-2.5 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-50 dark:border-white/8 dark:text-white/30 dark:hover:bg-white/5"
                  >
                    Don't show again
                  </button>
                </div>
                <div className="space-y-0.5">
                  <ChecklistItem>
                    Create your first note{" "}
                    <span className="ml-1" aria-hidden>
                      🗒
                    </span>
                  </ChecklistItem>
                  <ChecklistItem>
                    Ask your{" "}
                    <span className="mx-1" aria-hidden>
                      🤖
                    </span>{" "}
                    AI assistant about any file/note, or to brainstorm with you
                  </ChecklistItem>
                  <ChecklistItem>
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden>🍎 ☁️ 🌐 🪟</span>
                      <span>Get the Fabric apps and browser extensions</span>
                    </span>
                  </ChecklistItem>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* ── Organizations ───────────────────────────────────────────────── */}
          <section className="mb-10">
            <div className="mb-4">
              <SectionHeading label="Organizações" />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {orgs.map((org, i) => (
                <OrgCard key={org.id} org={org} index={i} />
              ))}
              <CreateCard
                label="Criar organização"
                onClick={() => setCreating(true)}
              />
            </div>
          </section>

          {/* ── Recent spaces ───────────────────────────────────────────────── */}
          <section>
            <div className="mb-4">
              <SectionHeading label="Espaços recentes" />
            </div>
            <div className="flex gap-3">
              <SpaceCard
                label="Inbox"
                icon={BookmarkIcon}
                bgClass="bg-purple-500"
              />
              <SpaceCard
                label="Example space"
                icon={FolderIcon}
                bgClass="bg-blue-500"
              />
            </div>
          </section>
        </div>
      </main>

      <FloatingBar />
    </div>
  );
}
