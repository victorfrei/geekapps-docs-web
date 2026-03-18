"use client";

import {
  Bell,
  Book,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  HelpCircle,
  Home,
  LayoutDashboard,
  MessageCircle,
  Moon,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { useSidebar } from "@/contexts/SidebarManager";
import { useTheme } from "@/contexts/ThemeManager";
import { organizations } from "@/lib/mock-data";

// ─── Types ──────────────────────────────────────────────────────────────────

type ActivePanel = "search" | "notifications" | "settings" | "help" | null;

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
  orgs?: OrgEntry[];
  currentOrgId?: string;
  orgId?: string;
  documents?: DocEntry[];
  currentDocId?: string;
  currentPageId?: string;
  onPageSelect?: (pageId: string) => void;
  onAddDocument?: () => void;
  onAddPage?: () => void;
  userName?: string;
  userDisplayName?: string;
  userEmail?: string;
}

// ─── Shared styles ───────────────────────────────────────────────────────────

const BTN =
  "flex h-8 w-full items-center gap-2.5 rounded px-2 text-[13px] text-gray-700 transition-colors hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/5";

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

function LogoMark() {
  return (
    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-indigo-100 dark:bg-indigo-500/20">
      <LayoutDashboard className="size-3 text-indigo-600 dark:text-indigo-400" />
    </div>
  );
}

// ─── Animated label ───────────────────────────────────────────────────────────

function Label({ expanded, children }: { expanded: boolean; children: React.ReactNode }) {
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

// ─── Panel shell (rendered via portal) ───────────────────────────────────────

function Panel({
  title,
  onClose,
  sidebarWidth,
  children,
}: {
  title: string;
  onClose: () => void;
  sidebarWidth: number;
  children: React.ReactNode;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      {/* backdrop */}
      <div
        className="fixed inset-0 z-20"
        onClick={onClose}
      />
      {/* panel */}
      <motion.div
        initial={{ opacity: 0, x: -6 }}
        animate={{ opacity: 1, x: 0, left: sidebarWidth }}
        exit={{ opacity: 0, x: -6 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        style={{ left: sidebarWidth }}
        className="fixed top-0 z-30 flex h-screen w-72 flex-col border-r border-gray-100 bg-white shadow-xl dark:border-white/6 dark:bg-[#0f0f10]"
      >
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-gray-100 px-4 dark:border-white/6">
          <span className="text-[13px] font-semibold text-gray-900 dark:text-white">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 transition-colors hover:text-gray-700 dark:text-white/30 dark:hover:text-white/70"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto">{children}</div>
      </motion.div>
    </>
  );
}

// ─── Search panel ─────────────────────────────────────────────────────────────

const ALL_ITEMS = organizations.flatMap((org) => [
  {
    type: "org" as const,
    id: org.id,
    name: org.name,
    sub: `${org.projects.length} documento${org.projects.length !== 1 ? "s" : ""}`,
    href: `/organizations/${org.id}`,
  },
  ...org.projects.map((p) => ({
    type: "doc" as const,
    id: p.id,
    name: p.name,
    sub: org.name,
    href: `/organizations/${org.id}/projects/${p.id}`,
  })),
]);

function SearchPanel({ onClose, sidebarWidth }: { onClose: () => void; sidebarWidth: number }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const results = query.trim()
    ? ALL_ITEMS.filter((item) =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.sub.toLowerCase().includes(query.toLowerCase()),
      )
    : [];

  return (
    <Panel title="Pesquisar" onClose={onClose} sidebarWidth={sidebarWidth}>
      <div className="border-b border-gray-100 p-3 dark:border-white/6">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400 dark:text-white/25" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar organizações e documentos…"
            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-8 pr-3 text-[13px] text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:border-white/8 dark:bg-white/4 dark:text-white dark:placeholder-white/20 dark:focus:border-white/15 dark:focus:ring-0"
          />
        </div>
      </div>

      {query.trim() === "" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
          <Search className="size-8 text-gray-200 dark:text-white/10" />
          <p className="text-[13px] text-gray-400 dark:text-white/25">
            Digite para buscar
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2">
          <p className="text-[13px] text-gray-400 dark:text-white/25">Nenhum resultado.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-50 dark:divide-white/4">
          {results.map((item) => (
            <Link
              key={`${item.type}-${item.id}`}
              href={item.href}
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-2.5 no-underline transition-colors hover:bg-gray-50 dark:hover:bg-white/4"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gray-100 dark:bg-white/6">
                {item.type === "org" ? (
                  <LayoutDashboard className="size-3.5 text-gray-500 dark:text-white/40" />
                ) : (
                  <FileText className="size-3.5 text-gray-500 dark:text-white/40" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-gray-900 dark:text-white">
                  {item.name}
                </p>
                <p className="truncate text-[11px] text-gray-400 dark:text-white/30">{item.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Panel>
  );
}

// ─── Notifications panel ──────────────────────────────────────────────────────

const MOCK_NOTIFICATIONS = [
  {
    id: "n1",
    title: "Core API atualizado",
    desc: "Nova versão v1.2.0 disponível para revisão.",
    time: "5 min",
    read: false,
    icon: FileText,
  },
  {
    id: "n2",
    title: "Convite recebido",
    desc: "Atlas Labs adicionou você como membro.",
    time: "2 h",
    read: false,
    icon: LayoutDashboard,
  },
  {
    id: "n3",
    title: "Billing API publicado",
    desc: "Documentação publicada com sucesso.",
    time: "ontem",
    read: true,
    icon: FileText,
  },
  {
    id: "n4",
    title: "Novo comentário",
    desc: "Bruno comentou em API Reference.",
    time: "2 d",
    read: true,
    icon: MessageCircle,
  },
];

function NotificationsPanel({ onClose, sidebarWidth }: { onClose: () => void; sidebarWidth: number }) {
  const [items, setItems] = useState(MOCK_NOTIFICATIONS);
  const unreadCount = items.filter((n) => !n.read).length;

  function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  return (
    <Panel title="Notificações" onClose={onClose} sidebarWidth={sidebarWidth}>
      {unreadCount > 0 && (
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2 dark:border-white/6">
          <span className="text-[12px] text-gray-400 dark:text-white/30">
            {unreadCount} não lida{unreadCount !== 1 ? "s" : ""}
          </span>
          <button
            type="button"
            onClick={markAllRead}
            className="text-[12px] text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            Marcar todas como lidas
          </button>
        </div>
      )}

      <div className="divide-y divide-gray-50 dark:divide-white/4">
        {items.map((n) => {
          const Icon = n.icon;
          return (
            <div
              key={n.id}
              className={`flex gap-3 px-4 py-3 transition-colors ${n.read ? "opacity-50" : ""}`}
            >
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-500/10">
                <Icon className="size-3.5 text-indigo-500 dark:text-indigo-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-gray-900 dark:text-white">{n.title}</p>
                <p className="mt-0.5 text-[12px] leading-snug text-gray-400 dark:text-white/30">{n.desc}</p>
                <p className="mt-1 text-[11px] text-gray-300 dark:text-white/20">{n.time}</p>
              </div>
              {!n.read && (
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              )}
            </div>
          );
        })}
      </div>

      {items.every((n) => n.read) && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2">
          <Bell className="size-8 text-gray-200 dark:text-white/10" />
          <p className="text-[13px] text-gray-400 dark:text-white/25">Tudo em dia!</p>
        </div>
      )}
    </Panel>
  );
}

// ─── Settings panel ───────────────────────────────────────────────────────────

function SettingsPanel({ onClose, sidebarWidth }: { onClose: () => void; sidebarWidth: number }) {
  const { mode, SetMode } = useTheme();

  return (
    <Panel title="Configurações" onClose={onClose} sidebarWidth={sidebarWidth}>
      <div className="p-4 space-y-5">
        {/* Appearance */}
        <section>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-white/25">
            Aparência
          </p>
          <div className="flex gap-2">
            {(["light", "dark"] as const).map((m) => {
              const active = mode === m;
              const Icon = m === "light" ? Sun : Moon;
              const label = m === "light" ? "Claro" : "Escuro";
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => SetMode(m)}
                  className={[
                    "flex flex-1 items-center justify-center gap-2 rounded-lg border py-2 text-[13px] transition-colors",
                    active
                      ? "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-400"
                      : "border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:border-white/8 dark:text-white/30 dark:hover:text-white/60",
                  ].join(" ")}
                >
                  <Icon className="size-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Account */}
        <section>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-white/25">
            Conta
          </p>
          <div className="space-y-1">
            {["Perfil", "Segurança", "Integrações", "Plano e cobrança"].map((item) => (
              <button
                key={item}
                type="button"
                className="flex h-8 w-full items-center justify-between rounded-lg px-3 text-[13px] text-gray-700 transition-colors hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/5"
              >
                {item}
                <ChevronRight className="size-3.5 text-gray-300 dark:text-white/20" />
              </button>
            ))}
          </div>
        </section>

        {/* Notifications */}
        <section>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-white/25">
            Notificações
          </p>
          <div className="space-y-2">
            {[
              { label: "Atualizações de documentos", defaultOn: true },
              { label: "Convites de organizações", defaultOn: true },
              { label: "Comentários", defaultOn: false },
            ].map((pref) => (
              <ToggleRow key={pref.label} label={pref.label} defaultOn={pref.defaultOn} />
            ))}
          </div>
        </section>
      </div>
    </Panel>
  );
}

function ToggleRow({ label, defaultOn }: { label: string; defaultOn: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between">
      <span className="text-[13px] text-gray-700 dark:text-white/60">{label}</span>
      <button
        type="button"
        onClick={() => setOn((v) => !v)}
        className={`relative h-5 w-9 rounded-full transition-colors ${on ? "bg-indigo-500" : "bg-gray-200 dark:bg-white/10"}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4" : "translate-x-0.5"}`}
        />
      </button>
    </div>
  );
}

// ─── Help panel ───────────────────────────────────────────────────────────────

const FAQ = [
  {
    q: "Como criar um novo documento?",
    a: "Acesse a organização desejada na sidebar e clique em '+ Novo documento' ou use o botão '+' no cabeçalho.",
  },
  {
    q: "Como publicar minha documentação?",
    a: "Use o botão 'Publicar' na barra flutuante inferior do editor para tornar sua documentação pública.",
  },
  {
    q: "Como convidar membros para a organização?",
    a: "Vá em Configurações > Conta > Perfil e na seção de membros clique em 'Convidar'.",
  },
  {
    q: "Posso ter múltiplas versões de uma API?",
    a: "Sim, cada documento suporta múltiplas versões (ex: v1, v2). As versões ficam na arvore lateral.",
  },
];

function HelpPanel({ onClose, sidebarWidth }: { onClose: () => void; sidebarWidth: number }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <Panel title="Ajuda" onClose={onClose} sidebarWidth={sidebarWidth}>
      <div className="p-4 space-y-4">
        {/* Links rápidos */}
        <section>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-white/25">
            Links rápidos
          </p>
          <div className="space-y-1">
            {[
              { label: "Documentação", icon: Book },
              { label: "Suporte", icon: MessageCircle },
              { label: "Status do sistema", icon: ExternalLink },
            ].map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                className="flex h-8 w-full items-center gap-2.5 rounded-lg px-3 text-[13px] text-gray-700 transition-colors hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/5"
              >
                <Icon className="size-3.5 text-gray-400 dark:text-white/25" />
                {label}
                <ExternalLink className="ml-auto size-3 text-gray-300 dark:text-white/15" />
              </button>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-white/25">
            Perguntas frequentes
          </p>
          <div className="space-y-1">
            {FAQ.map((item, i) => (
              <div key={i} className="rounded-lg border border-gray-100 dark:border-white/6">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-3 py-2.5 text-left"
                >
                  <span className="text-[13px] font-medium text-gray-900 dark:text-white">{item.q}</span>
                  <motion.span
                    animate={{ rotate: openFaq === i ? 90 : 0 }}
                    transition={{ duration: 0.15 }}
                    className="ml-2 shrink-0 inline-flex"
                  >
                    <ChevronRight className="size-3.5 text-gray-400 dark:text-white/25" />
                  </motion.span>
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-gray-100 px-3 py-2.5 text-[12px] leading-relaxed text-gray-500 dark:border-white/6 dark:text-white/40">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Panel>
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

        <Link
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
        </Link>
      </div>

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
                <Link
                  key={page.id}
                  href={href}
                  className="flex items-center gap-2 rounded py-1 pl-7 pr-2 text-[12px] text-gray-600 no-underline transition-colors hover:bg-gray-100 dark:text-white/50 dark:hover:bg-white/5"
                >
                  <FileText className="size-3 shrink-0 text-gray-300 dark:text-white/20" />
                  <span className="truncate">{page.name}</span>
                </Link>
              );
            })}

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
  const { expanded, setExpanded, setSelectedOrgId } = useSidebar();
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const [openDocsSection, setOpenDocsSection] = useState(true);
  const [expandedDocs, setExpandedDocs] = useState<Set<string>>(
    () => new Set(currentDocId ? [currentDocId] : []),
  );
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [portalMounted, setPortalMounted] = useState(false);
  const orgMenuRef = useRef<HTMLDivElement>(null);

  const sidebarWidth = expanded ? 240 : 48;
  const currentOrgName = orgs?.find((o) => o.id === currentOrgId)?.name ?? "GeekApps Docs";
  const hasOrg = Boolean(currentOrgId || orgId);
  const hasDocs = documents && documents.length > 0;
  const unreadCount = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  useEffect(() => { setPortalMounted(true); }, []);

  useEffect(() => {
    if (currentDocId) {
      setExpandedDocs((prev) => {
        if (prev.has(currentDocId)) return prev;
        return new Set([...prev, currentDocId]);
      });
    }
  }, [currentDocId]);

  useEffect(() => {
    if (!orgMenuOpen) return;
    function handleClick(e: MouseEvent) {
      if (orgMenuRef.current && !orgMenuRef.current.contains(e.target as Node)) {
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

  function togglePanel(panel: NonNullable<ActivePanel>) {
    setActivePanel((prev) => (prev === panel ? null : panel));
    if (!expanded) setExpanded(true);
  }

  const navItems = [
    {
      id: "search" as const,
      label: "Pesquisar",
      icon: Search,
    },
    {
      id: "notifications" as const,
      label: "Notificações",
      icon: Bell,
      badge: unreadCount > 0,
    },
    {
      id: "settings" as const,
      label: "Configurações",
      icon: Settings,
    },
    {
      id: "help" as const,
      label: "Ajuda",
      icon: HelpCircle,
    },
  ];

  return (
    <>
      <motion.aside
        initial={{ width: sidebarWidth }}
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className="sticky top-0 z-40 flex h-screen shrink-0 flex-col overflow-hidden border-r border-gray-100 bg-white dark:border-white/6 dark:bg-[#0a0a0b]"
      >
        {/* ── Org switcher ──────────────────────────────────────────────── */}
        <div ref={orgMenuRef} className="relative shrink-0">
          <div className="flex h-11 w-full items-center border-b border-gray-100 dark:border-white/6">
            <button
              type="button"
              onClick={() => {
                if (!expanded) {
                  setExpanded(true);
                } else if (orgs && orgs.length > 0) {
                  setOrgMenuOpen((v) => !v);
                }
              }}
              className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 transition-colors hover:bg-gray-50 dark:hover:bg-white/3"
            >
              {hasOrg ? <OrgBadge name={currentOrgName} size={20} /> : <LogoMark />}
              <Label expanded={expanded}>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {currentOrgName}
                </span>
              </Label>
              {expanded && orgs && orgs.length > 0 && (
                <div className="ml-auto flex shrink-0 items-center gap-0.5 text-gray-400">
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

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? "Recolher menu" : "Expandir menu"}
              className="flex h-full shrink-0 items-center justify-center px-2.5 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-700 dark:hover:bg-white/3 dark:hover:text-white/60"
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
                  <Link
                    key={org.id}
                    href={`/organizations/${org.id}`}
                    onClick={() => { setOrgMenuOpen(false); setSelectedOrgId(org.id); }}
                    className="flex items-center gap-2.5 px-3 py-2 text-[13px] text-gray-700 no-underline transition-colors hover:bg-gray-50 dark:text-white/70 dark:hover:bg-white/5"
                  >
                    <OrgBadge name={org.name} size={18} />
                    <span className="flex-1 truncate">{org.name}</span>
                    {org.id === currentOrgId && (
                      <Check className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                    )}
                  </Link>
                ))}
                <div className="border-t border-gray-100 px-3 py-1.5 dark:border-white/8">
                  <Link
                    href="/organizations"
                    onClick={() => setOrgMenuOpen(false)}
                    className="flex items-center gap-2 text-[13px] text-gray-400 no-underline transition-colors hover:text-gray-700 dark:text-white/30 dark:hover:text-white/60"
                  >
                    <Plus className="size-3.5" />
                    Nova organização
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Primary nav ───────────────────────────────────────────────── */}
        <div className="flex shrink-0 flex-col gap-0.5 px-2 pt-1.5">
          <Link
            href="/organizations"
            onClick={() => setActivePanel(null)}
            className={`${BTN} no-underline ${!hasOrg && !activePanel ? "bg-gray-100 font-medium text-gray-900 dark:bg-white/8 dark:text-white" : ""}`}
            title={!expanded ? "Início" : undefined}
          >
            <Home className="size-[18px] shrink-0" />
            <Label expanded={expanded}>Início</Label>
          </Link>

          {navItems.map(({ id, label, icon: Icon, badge }) => {
            const isActive = activePanel === id;
            return (
              <div key={id} className="relative">
                <button
                  type="button"
                  onClick={() => togglePanel(id)}
                  title={!expanded ? label : undefined}
                  className={[
                    BTN,
                    isActive
                      ? "bg-gray-100 font-medium text-gray-900 dark:bg-white/8 dark:text-white"
                      : "",
                  ].join(" ")}
                >
                  <Icon className="size-[18px] shrink-0" />
                  <Label expanded={expanded}>{label}</Label>
                </button>
                {badge && (
                  <span className="pointer-events-none absolute left-[22px] top-1 h-1.5 w-1.5 rounded-full bg-red-500" />
                )}
              </div>
            );
          })}
        </div>

        {/* ── Documents section ─────────────────────────────────────────── */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {expanded && (hasDocs || onAddDocument) && (
            <>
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

          {!expanded && hasDocs && (
            <div className="flex h-8 w-full items-center justify-center px-2 pt-1">
              <FileText className="size-[18px] text-gray-400 dark:text-white/25" />
            </div>
          )}
        </div>

        {/* ── Bottom: user ──────────────────────────────────────────────── */}
        <div className="flex shrink-0 flex-col gap-0.5 border-t border-gray-100 px-2 py-2 dark:border-white/6">
          <div className="flex h-8 w-full cursor-pointer items-center gap-2.5 rounded px-2 transition-colors hover:bg-gray-100 dark:hover:bg-white/5">
            <div className="flex h-6 w-6 shrink-0 select-none items-center justify-center rounded-full bg-gray-900 text-[10px] font-semibold text-white dark:bg-white dark:text-gray-900">
              {userName?.[0]?.toUpperCase() ?? "S"}
            </div>
            <Label expanded={expanded}>
              <span className="text-[13px] text-gray-700 dark:text-white/60">
                {userDisplayName ?? "Sam Lee"}
              </span>
            </Label>
          </div>
        </div>
      </motion.aside>

      {/* ── Panels (via portal) ───────────────────────────────────────────── */}
      {portalMounted && createPortal(
        <AnimatePresence>
          {activePanel === "search" && (
            <SearchPanel
              key="search"
              onClose={() => setActivePanel(null)}
              sidebarWidth={sidebarWidth}
            />
          )}
          {activePanel === "notifications" && (
            <NotificationsPanel
              key="notifications"
              onClose={() => setActivePanel(null)}
              sidebarWidth={sidebarWidth}
            />
          )}
          {activePanel === "settings" && (
            <SettingsPanel
              key="settings"
              onClose={() => setActivePanel(null)}
              sidebarWidth={sidebarWidth}
            />
          )}
          {activePanel === "help" && (
            <HelpPanel
              key="help"
              onClose={() => setActivePanel(null)}
              sidebarWidth={sidebarWidth}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
