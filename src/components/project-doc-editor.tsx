"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, Plus, Share2, Eye, FileText } from "lucide-react";
import type { Organization, Project, DocPage, ProjectRoute, TiptapDoc } from "@/lib/mock-data";
import { saveProject } from "@/lib/project-store";
import { TiptapEditor } from "@/components/tiptap-editor";

// ─── Method badge colors ──────────────────────────────────────────────────────

const METHOD_COLOR: Record<string, string> = {
  GET: "text-emerald-400",
  POST: "text-sky-400",
  PUT: "text-amber-400",
  PATCH: "text-amber-400",
  DELETE: "text-rose-400",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function patchRouteDoc(project: Project, routeId: string, doc: TiptapDoc): Project {
  return {
    ...project,
    versions: project.versions.map((v) => ({
      ...v,
      pages: v.pages.map((p) => ({
        ...p,
        routes: p.routes.map((r) =>
          r.id === routeId ? { ...r, docContent: doc } : r,
        ),
      })),
    })),
  };
}

function findRoute(project: Project, routeId: string): ProjectRoute | undefined {
  for (const v of project.versions) {
    for (const p of v.pages) {
      for (const r of p.routes) {
        if (r.id === routeId) return r;
      }
    }
  }
}

function findPage(project: Project, routeId: string): DocPage | undefined {
  for (const v of project.versions) {
    for (const p of v.pages) {
      if (p.routes.some((r) => r.id === routeId)) return p;
    }
  }
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

type SidebarProps = {
  project: Project;
  activeRouteId: string | null;
  onSelectRoute: (routeId: string) => void;
  editable?: boolean;
};

function Sidebar({ project, activeRouteId, onSelectRoute, editable = true }: SidebarProps) {
  const version = project.versions[0];
  const [expandedPages, setExpandedPages] = useState<Set<string>>(
    () => new Set(version?.pages.map((p) => p.id)),
  );

  function togglePage(pageId: string) {
    setExpandedPages((prev) => {
      const next = new Set(prev);
      if (next.has(pageId)) next.delete(pageId);
      else next.add(pageId);
      return next;
    });
  }

  if (!version) return null;

  return (
    <nav className="w-56 shrink-0 border-r border-white/6 overflow-y-auto flex flex-col">
      {/* Version badge */}
      <div className="px-4 py-3 border-b border-white/6">
        <span className="text-[11px] font-semibold text-white/30 uppercase tracking-wider">
          {version.name}
        </span>
      </div>

      <div className="flex-1 py-2">
        {version.pages.map((page) => {
          const expanded = expandedPages.has(page.id);
          // Group routes by section
          const sections = page.sections;
          const noSection = page.routes.filter((r) => !r.sectionId);

          return (
            <div key={page.id}>
              {/* Page header */}
              <button
                type="button"
                onClick={() => togglePage(page.id)}
                className="w-full flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-white/50 hover:text-white/70 transition-colors group"
              >
                {expanded ? (
                  <ChevronDown size={12} className="shrink-0 text-white/30" />
                ) : (
                  <ChevronRight size={12} className="shrink-0 text-white/30" />
                )}
                <FileText size={12} className="shrink-0" />
                <span className="truncate">{page.name}</span>
              </button>

              {expanded && (
                <div className="mb-1">
                  {/* Routes without section */}
                  {noSection.map((route) => (
                    <RouteItem
                      key={route.id}
                      route={route}
                      active={activeRouteId === route.id}
                      onSelect={() => onSelectRoute(route.id)}
                      depth={1}
                    />
                  ))}

                  {/* Sections */}
                  {sections.map((section) => {
                    const sectionRoutes = page.routes.filter(
                      (r) => r.sectionId === section.id,
                    );
                    return (
                      <div key={section.id}>
                        <div className="px-5 py-1 mt-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-white/20">
                            {section.name}
                          </span>
                        </div>
                        {sectionRoutes.map((route) => (
                          <RouteItem
                            key={route.id}
                            route={route}
                            active={activeRouteId === route.id}
                            onSelect={() => onSelectRoute(route.id)}
                            depth={2}
                          />
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}

type RouteItemProps = {
  route: ProjectRoute;
  active: boolean;
  onSelect: () => void;
  depth: number;
};

function RouteItem({ route, active, onSelect, depth }: RouteItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full flex items-center gap-2 py-1 pr-3 text-[12px] transition-colors rounded-md mx-1 ${active ? "bg-white/[0.06] text-white/90" : "text-white/40 hover:text-white/70 hover:bg-white/[0.03]"}`}
      style={{ paddingLeft: depth * 12 + 4 }}
    >
      <span
        className={`text-[9px] font-bold font-mono shrink-0 w-9 text-center ${METHOD_COLOR[route.method] ?? "text-white/40"}`}
      >
        {route.method}
      </span>
      <span className="truncate text-left">{route.name}</span>
    </button>
  );
}

// ─── Main editor shell ────────────────────────────────────────────────────────

type ProjectDocEditorProps = {
  organization: Organization;
  initialProject: Project;
  orgId: string;
  projectId: string;
};

export function ProjectDocEditor({
  organization,
  initialProject,
  orgId,
  projectId,
}: ProjectDocEditorProps) {
  const [project, setProject] = useState<Project>(initialProject);
  const firstRoute = project.versions[0]?.pages[0]?.routes[0];
  const [activeRouteId, setActiveRouteId] = useState<string | null>(
    firstRoute?.id ?? null,
  );

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeRoute = activeRouteId ? findRoute(project, activeRouteId) : null;

  const handleUpdate = useCallback(
    (json: TiptapDoc) => {
      if (!activeRouteId) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        setProject((prev) => {
          const updated = patchRouteDoc(prev, activeRouteId, json);
          saveProject(orgId, projectId, updated);
          return updated;
        });
      }, 500);
    },
    [activeRouteId, orgId, projectId],
  );

  const handleSelectRoute = useCallback(
    (routeId: string) => {
      setActiveRouteId(routeId);
    },
    [],
  );

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0b] text-white overflow-hidden">
      {/* Header */}
      <header className="h-12 shrink-0 border-b border-white/6 flex items-center px-4 gap-3 bg-[#0a0a0b]/80 backdrop-blur-sm z-10">
        <Link
          href={`/organizations/${organization.id}`}
          className="text-[12px] text-white/30 hover:text-white/60 transition-colors shrink-0"
        >
          ← {organization.name}
        </Link>
        <span className="text-white/10">/</span>
        <span className="text-[13px] font-medium text-white/70 truncate">{project.name}</span>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href={`/organizations/${organization.id}/projects/${projectId}/preview`}
            className="flex items-center gap-1.5 text-[12px] text-white/40 hover:text-white/70 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-white/[0.05]"
          >
            <Eye size={13} />
            Preview
          </Link>
          <button
            type="button"
            className="flex items-center gap-1.5 text-[12px] text-white/40 hover:text-white/70 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-white/[0.05]"
          >
            <Share2 size={13} />
            Compartilhar
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 text-[12px] bg-white/[0.08] hover:bg-white/[0.12] text-white/80 transition-colors px-3 py-1.5 rounded-lg font-medium"
          >
            Publicar
          </button>
          <div className="w-7 h-7 rounded-full bg-white/[0.08] border border-white/10 flex items-center justify-center text-[11px] text-white/50 ml-1">
            U
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          project={project}
          activeRouteId={activeRouteId}
          onSelectRoute={handleSelectRoute}
        />

        {/* Editor area */}
        <main className="flex-1 overflow-y-auto">
          {activeRoute ? (
            <TiptapEditor
              key={activeRouteId}
              initialContent={activeRoute.docContent}
              activeRouteId={activeRouteId}
              onUpdate={handleUpdate}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-white/20 text-[13px]">
              Selecione uma rota para editar
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
