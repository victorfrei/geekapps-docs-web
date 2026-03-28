"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Home,
  BarChart2,
  Settings,
  Users,
  GitBranch,
  Cpu,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Globe,
  ChevronDown,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Documents } from "@/generated/prisma/client";

export type OrgTab =
  | "overview"
  | "activity"
  | "analytics"
  | "teams"
  | "workflows"
  | "settings";

export const ORG_NAV: {
  label: string;
  value: OrgTab;
  icon: React.ReactNode;
  activeColor: string;
}[] = [
  {
    label: "Overview",
    value: "overview",
    icon: <Home size={15} />,
    activeColor: "text-indigo-400",
  },
  {
    label: "Activity",
    value: "activity",
    icon: <Activity size={15} />,
    activeColor: "text-sky-400",
  },
  {
    label: "Analytics",
    value: "analytics",
    icon: <BarChart2 size={15} />,
    activeColor: "text-violet-400",
  },
  {
    label: "Teams",
    value: "teams",
    icon: <Users size={15} />,
    activeColor: "text-emerald-400",
  },
  {
    label: "Workflows",
    value: "workflows",
    icon: <GitBranch size={15} />,
    activeColor: "text-amber-400",
  },
  {
    label: "Settings",
    value: "settings",
    icon: <Settings size={15} />,
    activeColor: "text-white/70",
  },
];

export type DocTab = "pages" | "analytics" | "workflows" | "settings";

export const DOC_NAV: {
  label: string;
  value: DocTab;
  icon: React.ReactNode;
}[] = [
  { label: "Pages", value: "pages", icon: <BookOpen size={15} /> },
  { label: "Analytics", value: "analytics", icon: <BarChart2 size={15} /> },
  { label: "Workflows", value: "workflows", icon: <GitBranch size={15} /> },
  { label: "Settings", value: "settings", icon: <Settings size={15} /> },
];

interface SidebarProps {
  org: { id: string; name: string; slug: string };
  documents: Documents[];
  organizationId: string;
  selectedDocId: string | null;
  onSelectDoc: (id: string | null) => void;
  orgTab: OrgTab;
  onOrgTab: (t: OrgTab) => void;
  docTab: DocTab;
  onDocTab: (t: DocTab) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({
  org,
  documents,
  organizationId,
  selectedDocId,
  onSelectDoc,
  orgTab,
  onOrgTab,
  docTab,
  onDocTab,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [docsExpanded, setDocsExpanded] = useState(true);
  const selectedDoc = documents.find((d) => d.id === selectedDocId) ?? null;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-30 lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 flex flex-col bg-[#0f0f10] border-r border-white/6 shrink-0 transition-all duration-200",
          collapsed ? "w-12" : "w-56",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Logo row */}
        <div className="flex items-center justify-between h-12 px-3 border-b border-white/6 shrink-0">
          {!collapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-5 h-5 rounded bg-indigo-500/20 flex items-center justify-center shrink-0">
                <Cpu size={11} className="text-indigo-400" />
              </div>
              <span className="text-sm font-semibold text-white/80 font-mono truncate">
                {org.slug}
              </span>
            </div>
          )}
          {collapsed && (
            <div className="w-5 h-5 rounded bg-indigo-500/20 flex items-center justify-center mx-auto">
              <Cpu size={11} className="text-indigo-400" />
            </div>
          )}

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onMobileClose}
              className="lg:hidden p-1.5 rounded text-white/40 hover:text-white/80 transition-colors"
            >
              <X size={14} />
            </button>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex p-1.5 rounded text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors"
              title={collapsed ? "Expand" : "Collapse"}
            >
              {collapsed ? (
                <ChevronRight size={14} />
              ) : (
                <ChevronLeft size={14} />
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden min-h-0">
          {/* Org nav */}
          <div className={cn("pt-2 pb-1", collapsed ? "px-1" : "px-2")}>
            {!collapsed && (
              <div className="px-2 pb-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-white/25">
                  Organization
                </span>
              </div>
            )}
            {ORG_NAV.map((item) => {
              const active = !selectedDocId && orgTab === item.value;
              const href =
                item.value === "overview"
                  ? `/${organizationId}`
                  : `/${organizationId}/${item.value}`;
              return (
                <Link
                  key={item.value}
                  href={href}
                  onClick={() => {
                    onSelectDoc(null);
                    onOrgTab(item.value);
                  }}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "w-full flex items-center rounded text-sm transition-colors mb-0.5",
                    collapsed ? "justify-center p-2" : "gap-2.5 px-2.5 py-1.5",
                    active
                      ? cn("bg-white/7", item.activeColor)
                      : "text-white/50 hover:text-white/80 hover:bg-white/5",
                  )}
                >
                  <span className={active ? item.activeColor : ""}>
                    {item.icon}
                  </span>
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>

          <div className="mx-3 my-1.5 border-t border-white/6" />

          {/* Documents */}
          <div className={cn("pb-3", collapsed ? "px-1" : "px-2")}>
            {!collapsed ? (
              <button
                onClick={() => setDocsExpanded(!docsExpanded)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/25 hover:text-white/50 transition-colors rounded hover:bg-white/5 mb-1"
              >
                <span>Documents</span>
                <ChevronDown
                  size={10}
                  className={cn(
                    "transition-transform",
                    docsExpanded ? "rotate-0" : "-rotate-90",
                  )}
                />
              </button>
            ) : (
              <div className="flex justify-center py-1.5 mb-1">
                <Globe size={14} className="text-white/30" />
              </div>
            )}

            {(docsExpanded || collapsed) &&
              documents.map((doc) => (
                <DocNavItem
                  key={doc.id}
                  doc={doc}
                  organizationId={organizationId}
                  selected={selectedDocId === doc.id}
                  collapsed={collapsed}
                  onClick={() => onSelectDoc(doc.id)}
                />
              ))}
          </div>
        </div>

        {/* Doc context nav */}
        {selectedDoc && !collapsed && (
          <div className="border-t border-white/6 px-2 py-2">
            <div className="px-2.5 pb-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-white/25 truncate block">
                {selectedDoc.name}
              </span>
            </div>
            {DOC_NAV.map((item) => (
              <Link
                key={item.value}
                href={`/${organizationId}?doc=${selectedDoc.id}&docTab=${item.value}`}
                onClick={() => onDocTab(item.value)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded text-sm transition-colors mb-0.5",
                  docTab === item.value
                    ? "bg-white/7 text-white/90"
                    : "text-white/50 hover:text-white/80 hover:bg-white/5",
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>
        )}

        {selectedDoc && collapsed && (
          <div className="border-t border-white/6 px-1 py-2 space-y-0.5">
            {DOC_NAV.map((item) => (
              <Link
                key={item.value}
                href={`/${organizationId}?doc=${selectedDoc.id}&docTab=${item.value}`}
                onClick={() => onDocTab(item.value)}
                title={item.label}
                className={cn(
                  "w-full flex justify-center p-2 rounded text-sm transition-colors",
                  docTab === item.value
                    ? "bg-white/7 text-white/90"
                    : "text-white/50 hover:text-white/80 hover:bg-white/5",
                )}
              >
                {item.icon}
              </Link>
            ))}
          </div>
        )}
      </aside>
    </>
  );
}

function DocNavItem({
  doc,
  organizationId,
  selected,
  collapsed,
  onClick,
}: {
  doc: Documents;
  organizationId: string;
  selected: boolean;
  collapsed: boolean;
  onClick: () => void;
}) {
  const isPublished = doc.configPublished != null;
  const dot = isPublished ? "bg-emerald-400" : "bg-amber-400/70";

  return (
    <Link
      href={`/${organizationId}?doc=${doc.id}&docTab=pages`}
      onClick={onClick}
      title={collapsed ? doc.name : undefined}
      className={cn(
        "w-full flex items-center rounded text-sm transition-colors mb-0.5",
        collapsed ? "justify-center p-2" : "gap-2.5 px-2.5 py-1.5",
        selected
          ? "bg-white/7 text-white/90"
          : "text-white/50 hover:text-white/80 hover:bg-white/5",
      )}
    >
      {collapsed ? (
        <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", dot)} />
      ) : (
        <>
          <span
            className={cn("w-1.5 h-1.5 rounded-full shrink-0 mt-px", dot)}
          />
          <span className="flex-1 truncate text-left font-mono text-xs">
            {doc.name}
          </span>
        </>
      )}
    </Link>
  );
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="lg:hidden p-2 rounded text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors"
    >
      <Menu size={17} />
    </button>
  );
}
