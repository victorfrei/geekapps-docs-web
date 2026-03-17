"use client";

/**
 * Sidebar — unified navigation strip for all pages.
 *
 * Structure (top → bottom):
 *  ┌─────────────────────────────────────────────────────────┐
 *  │ [OrgBadge] Org name  [v] [...]   ← org switcher dropdown │
 *  ├─────────────────────────────────────────────────────────┤
 *  │  🔍 Pesquisar                                            │
 *  │  🏠 Início                                              │
 *  │  🔔 Notificações                                         │
 *  │  ⚙  Configurações                                        │
 *  │  ?  Ajuda                                               │
 *  ├─────────────────────────────────────────────────────────┤
 *  │  DOCUMENTOS ▶                                           │
 *  │   ▶ [doc] Core API                                      │
 *  │       • Introdução                                      │
 *  │       • API Reference          ← pages (when expanded)  │
 *  │       + Nova página            ← only when onAddPage    │
 *  │   ▶ [doc] Billing API                                   │
 *  │   + Novo documento             ← only when onAddDocument│
 *  ├─────────────────────────────────────────────────────────┤
 *  │  [avatar] Sam Lee              ← bottom                 │
 *  │                         [«]   ← collapse toggle         │
 *  └─────────────────────────────────────────────────────────┘
 *
 * Collapsed (w-12): icons only, no tree.
 * Expanded  (w-60): full tree.
 *
 * Props:
 *  orgs            — list of orgs for the switcher dropdown
 *  currentOrgId    — highlights the active org + checkmark
 *  orgId           — used to build navigation hrefs
 *  documents       — list of projects/docs (with pages via versions)
 *  currentDocId    — which document is open (auto-expanded)
 *  currentPageId   — which page is active (highlighted)
 *  onPageSelect    — when provided, clicking a page calls this instead of navigating
 *  onAddDocument   — shows "+ Novo documento" button
 *  onAddPage       — shows "+ Nova página" button inside the current document
 *  userName        — dicebear seed for Avatar
 *  userDisplayName — shown in Avatar dropdown
 *  userEmail       — shown in Avatar dropdown
 */

import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  HelpCircle,
  Home,
  LayoutDashboard,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

interface OrgEntry {
  id: string;
  name: string;
}

interface PageEntry {
  id: string;
  name: string;
  routes?: unknown[];
}

interface DocEntry {
  id: string;
  name: string;
  versions?: Array<{ id: string; pages: PageEntry[] }>;
}

interface SidebarProps {
  // Org switcher
  orgs?: OrgEntry[];
  currentOrgId?: string;
  // Documents tree
  orgId?: string;
  documents?: DocEntry[];
  currentDocId?: string;
  currentPageId?: string;
  onPageSelect?: (pageId: string) => void;
  onAddDocument?: () => void;
  onAddPage?: () => void;
  // User
  userName?: string;
  userDisplayName?: string;
  userEmail?: string;
}

// ─── Shared styles ──────────────────────────────────────────────────────────

const BTN =
  "flex h-7 w-full items-center gap-2 rounded px-2 text-[13px] text-gray-700 transition-colors hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/5";

// ─── Org badge ───────────────────────────────────────────────────────────────

function OrgBadge({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <div
      style={{ width: size, height: size, minWidth: size }}
      className="flex items-center justify-center rounded bg-indigo-500 text-[10px] font-bold text-white"
    >
      {name[0]?.toUpperCase() ?? "G"}
    </div>
  );
}

// ─── Logo mark (fallback when no org) ────────────────────────────────────────

function LogoMark() {
  return (
    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-indigo-100 dark:bg-indigo-500/20">
      <LayoutDashboard className="size-3 text-indigo-600 dark:text-indigo-400" />
    </div>
  );
}

// ─── Animated label (fades in/out on expand/collapse) ────────────────────────

function Label({
  expanded,
  children,
}: {
  expanded: boolean;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {expanded && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: 0.08, duration: 0.12 } }}
          exit={{ opacity: 0, transition: { duration: 0.05 } }}
          className="min-w-0 truncate"
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

// ─── Document tree item ───────────────────────────────────────────────────────

function DocItem({
  doc,
  orgId,
  isCurrentDoc,
  currentPageId,
  isExpanded,
  onToggle,
  onPageSelect,
  onAddPage,
}: {
  doc: DocEntry;
  orgId?: string;
  isCurrentDoc: boolean;
  currentPageId?: string;
  isExpanded: boolean;
  onToggle: () => void;
  onPageSelect?: (pageId: string) => void;
  onAddPage?: () => void;
}) {
  const allPages = doc.versions?.flatMap((v) => v.pages) ?? [];
  const href = orgId ? `/organizations/${orgId}/projects/${doc.id}` : "#";

  return (
    <div>
      {/* Document row */}
      <div className="group flex items-center gap-0.5">
        <button
          type="button"
          onClick={onToggle}
          className="flex h-6 w-5 shrink-0 items-center justify-center rounded text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-white/25 dark:hover:bg-white/8 dark:hover:text-white/60"
        >
          <motion.span
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.15 }}
            className="inline-flex"
          >
            <ChevronRight className="size-3" />
          </motion.span>
        </button>

        <a
          href={href}
          className={[
            "flex flex-1 min-w-0 items-center gap-2 rounded px-1.5 py-1 text-[13px] transition-colors no-underline",
            isCurrentDoc
              ? "bg-gray-100 font-medium text-gray-900 dark:bg-white/8 dark:text-white"
              : "text-gray-700 hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/5",
          ].join(" ")}
        >
          <FileText
            className={`size-3.5 shrink-0 ${isCurrentDoc ? "text-indigo-500 dark:text-indigo-400" : "text-gray-400 dark:text-white/25"}`}
          />
          <span className="truncate">{doc.name}</span>
        </a>
      </div>

      {/* Pages */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden"
          >
            {allPages.map((page) => {
              const isActive = page.id === currentPageId;

              if (onPageSelect && isCurrentDoc) {
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => onPageSelect(page.id)}
                    className={[
                      "relative flex w-full items-center gap-2 rounded py-1 pl-7 pr-2 text-[12px] transition-colors",
                      isActive
                        ? "bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400"
                        : "text-gray-600 hover:bg-gray-100 dark:text-white/50 dark:hover:bg-white/5 dark:hover:text-white/70",
                    ].join(" ")}
                  >
                    {isActive && (
                      <span className="absolute left-4 top-1/2 h-3 w-0.5 -translate-y-1/2 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                    )}
                    <FileText
                      className={`size-3 shrink-0 ${isActive ? "text-indigo-400" : "text-gray-300 dark:text-white/20"}`}
                    />
                    <span className="truncate">{page.name}</span>
                    {(page.routes as unknown[])?.length > 0 && (
                      <span
                        className={`ml-auto shrink-0 font-mono text-[10px] ${isActive ? "text-indigo-300" : "text-gray-300 dark:text-white/15"}`}
                      >
                        {(page.routes as unknown[]).length}
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <a
                  key={page.id}
                  href={href}
                  className="flex items-center gap-2 rounded py-1 pl-7 pr-2 text-[12px] text-gray-600 no-underline transition-colors hover:bg-gray-100 dark:text-white/50 dark:hover:bg-white/5"
                >
                  <FileText className="size-3 shrink-0 text-gray-300 dark:text-white/20" />
                  <span className="truncate">{page.name}</span>
                </a>
              );
            })}

            {/* Add page button — only for current doc when callback provided */}
            {isCurrentDoc && onAddPage && (
              <button
                type="button"
                onClick={onAddPage}
                className="flex w-full items-center gap-2 rounded py-1 pl-7 pr-2 text-[12px] text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-white/25 dark:hover:bg-white/5 dark:hover:text-white/50"
              >
                <Plus className="size-3 shrink-0" />
                Nova página
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Sidebar({
  orgs,
  currentOrgId,
  orgId,
  documents,
  currentDocId,
  currentPageId,
  onPageSelect,
  onAddDocument,
  onAddPage,
  userName,
  userDisplayName,
  userEmail: _userEmail,
}: SidebarProps) {
  const [expanded, setExpanded] = useState(true);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const [openDocsSection, setOpenDocsSection] = useState(true);
  const [expandedDocs, setExpandedDocs] = useState<Set<string>>(
    () => new Set(currentDocId ? [currentDocId] : []),
  );
  const orgMenuRef = useRef<HTMLDivElement>(null);

  const currentOrgName =
    orgs?.find((o) => o.id === currentOrgId)?.name ?? "GeekApps Docs";
  const hasOrg = Boolean(currentOrgId || orgId);
  const hasDocs = documents && documents.length > 0;

  // Auto-expand current document when it changes
  useEffect(() => {
    if (currentDocId) {
      setExpandedDocs((prev) => {
        if (prev.has(currentDocId)) return prev;
        return new Set([...prev, currentDocId]);
      });
    }
  }, [currentDocId]);

  // Close org dropdown on outside click
  useEffect(() => {
    if (!orgMenuOpen) return;
    function handleClick(e: MouseEvent) {
      if (
        orgMenuRef.current &&
        !orgMenuRef.current.contains(e.target as Node)
      ) {
        setOrgMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [orgMenuOpen]);

  function toggleDoc(id: string) {
    setExpandedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <motion.aside
      animate={{ width: expanded ? 240 : 48 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="sticky top-0 z-40 flex h-screen shrink-0 flex-col overflow-hidden border-r border-gray-100 bg-white dark:border-white/6 dark:bg-[#0a0a0b]"
    >
      {/* ── Workspace / org switcher ─────────────────────────────────────── */}
      <div ref={orgMenuRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => {
            if (!expanded) {
              setExpanded(true);
            } else if (orgs && orgs.length > 0) {
              setOrgMenuOpen((v) => !v);
            }
          }}
          className="flex h-11 w-full items-center justify-between px-3 transition-colors hover:bg-gray-50 dark:hover:bg-white/3"
        >
          <div className="flex min-w-0 items-center gap-2">
            {hasOrg ? (
              <OrgBadge name={currentOrgName} size={20} />
            ) : (
              <LogoMark />
            )}
            <Label expanded={expanded}>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {currentOrgName}
              </span>
            </Label>
          </div>

          {expanded && orgs && orgs.length > 0 && (
            <div className="ml-1 flex shrink-0 items-center gap-0.5 text-gray-400">
              <motion.span
                animate={{ rotate: orgMenuOpen ? 180 : 0 }}
                transition={{ duration: 0.15 }}
                className="inline-flex"
              >
                <ChevronDown className="size-3.5" />
              </motion.span>
              <MoreHorizontal className="size-3.5" />
            </div>
          )}
        </button>

        {/* Org dropdown */}
        <AnimatePresence>
          {orgMenuOpen && expanded && orgs && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              transition={{ duration: 0.1 }}
              className="absolute left-2 right-2 top-12 z-50 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-xl dark:border-white/10 dark:bg-[#1c1c1e]"
            >
              <p className="px-3 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-white/25">
                Organizações
              </p>
              {orgs.map((org) => (
                <a
                  key={org.id}
                  href={`/organizations/${org.id}`}
                  onClick={() => setOrgMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-[13px] text-gray-700 no-underline transition-colors hover:bg-gray-50 dark:text-white/70 dark:hover:bg-white/5"
                >
                  <OrgBadge name={org.name} size={18} />
                  <span className="flex-1 truncate">{org.name}</span>
                  {org.id === currentOrgId && (
                    <Check className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                  )}
                </a>
              ))}
              <div className="border-t border-gray-100 px-3 py-1.5 dark:border-white/8">
                <a
                  href="/organizations"
                  onClick={() => setOrgMenuOpen(false)}
                  className="flex items-center gap-2 text-[13px] text-gray-400 no-underline transition-colors hover:text-gray-700 dark:text-white/30 dark:hover:text-white/60"
                >
                  <Plus className="size-3.5" />
                  Nova organização
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Primary nav ──────────────────────────────────────────────────── */}
      <div className="flex shrink-0 flex-col gap-0.5 px-2 pt-1">
        <button type="button" className={BTN} title={!expanded ? "Pesquisar" : undefined}>
          <Search className="size-4 shrink-0 text-gray-500 dark:text-white/40" />
          <Label expanded={expanded}>Pesquisar</Label>
        </button>

        <a
          href="/organizations"
          className={`${BTN} no-underline ${!hasOrg ? "bg-gray-100 font-medium text-gray-900 dark:bg-white/8 dark:text-white" : ""}`}
          title={!expanded ? "Início" : undefined}
        >
          <Home className="size-4 shrink-0" />
          <Label expanded={expanded}>Início</Label>
        </a>

        <div className="relative">
          <button type="button" className={BTN} title={!expanded ? "Notificações" : undefined}>
            <Bell className="size-4 shrink-0 text-gray-500 dark:text-white/40" />
            <Label expanded={expanded}>Notificações</Label>
          </button>
          <span className="pointer-events-none absolute left-5 top-1 h-1.5 w-1.5 rounded-full bg-red-500" />
        </div>

        <button type="button" className={BTN} title={!expanded ? "Configurações" : undefined}>
          <Settings className="size-4 shrink-0 text-gray-500 dark:text-white/40" />
          <Label expanded={expanded}>Configurações</Label>
        </button>

        <button type="button" className={BTN} title={!expanded ? "Ajuda" : undefined}>
          <HelpCircle className="size-4 shrink-0 text-gray-500 dark:text-white/40" />
          <Label expanded={expanded}>Ajuda</Label>
        </button>
      </div>

      {/* ── Documents section ─────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {expanded && (hasDocs || onAddDocument) && (
          <>
            {/* Section header */}
            <button
              type="button"
              onClick={() => setOpenDocsSection((v) => !v)}
              className="flex w-full items-center gap-1 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-gray-400 transition-colors hover:text-gray-600 dark:text-white/25 dark:hover:text-white/50"
            >
              <motion.span
                animate={{ rotate: openDocsSection ? 90 : 0 }}
                transition={{ duration: 0.15 }}
                className="inline-flex"
              >
                <ChevronRight className="size-3" />
              </motion.span>
              Documentos
            </button>

            {/* Document tree */}
            <AnimatePresence>
              {openDocsSection && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex-1 overflow-y-auto overflow-x-hidden px-2 pb-2"
                >
                  {documents?.map((doc) => (
                    <DocItem
                      key={doc.id}
                      doc={doc}
                      orgId={orgId}
                      isCurrentDoc={doc.id === currentDocId}
                      currentPageId={currentPageId}
                      isExpanded={expandedDocs.has(doc.id)}
                      onToggle={() => toggleDoc(doc.id)}
                      onPageSelect={onPageSelect}
                      onAddPage={onAddPage}
                    />
                  ))}

                  {onAddDocument && (
                    <button
                      type="button"
                      onClick={onAddDocument}
                      className="mt-1 flex w-full items-center gap-2 rounded px-2 py-1 text-[12px] text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-white/25 dark:hover:bg-white/5 dark:hover:text-white/50"
                    >
                      <Plus className="size-3.5 shrink-0" />
                      Novo documento
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

        {/* Collapsed icon hint for documents */}
        {!expanded && hasDocs && (
          <div className="flex h-8 w-full items-center justify-center px-2">
            <FileText className="size-4 text-gray-400 dark:text-white/25" />
          </div>
        )}
      </div>

      {/* ── Bottom: user + collapse toggle ───────────────────────────────── */}
      <div className="flex shrink-0 flex-col gap-0.5 border-t border-gray-100 px-2 py-2 dark:border-white/6">
        {/* User row */}
        <div className="flex h-8 w-full cursor-pointer items-center gap-2 rounded px-2 transition-colors hover:bg-gray-100 dark:hover:bg-white/5">
          <div className="flex h-6 w-6 shrink-0 select-none items-center justify-center rounded-full bg-gray-900 text-[10px] font-semibold text-white dark:bg-white dark:text-gray-900">
            {userName?.[0]?.toUpperCase() ?? "S"}
          </div>
          <Label expanded={expanded}>
            <span className="text-[13px] text-gray-700 dark:text-white/60">
              {userDisplayName ?? "Sam Lee"}
            </span>
          </Label>
        </div>

        {/* Collapse toggle */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          title={expanded ? "Recolher menu" : "Expandir menu"}
          className={`${BTN} text-gray-400 ${expanded ? "justify-end" : "justify-center"}`}
        >
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="inline-flex"
          >
            <ChevronRight className="size-4" />
          </motion.span>
        </button>
      </div>
    </motion.aside>
  );
}
