"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Sidebar, MobileMenuButton } from "@/components/docs/sidebar";
import type { OrgTab, DocTab } from "@/components/docs/sidebar";
import { SearchBar } from "@/components/docs/search-bar";
import { OrgOverview } from "@/components/docs/org-overview";
import {
  OrgAnalytics,
  OrgTeams,
  OrgWorkflows,
  OrgSettings,
  OrgActivity,
} from "@/components/docs/org-tabs";
import {
  DocHeader,
  DocPages,
  DocAnalytics,
  DocWorkflows,
  DocSettings,
} from "@/components/docs/doc-tabs";
import { cn } from "@/lib/utils";
import { Bell, Settings, ChevronRight, Eye } from "lucide-react";
import { ORG_NAV, DOC_NAV } from "@/components/docs/sidebar";
import type {
  Documents,
  Members,
  ActivityLogs,
} from "@/generated/prisma/client";

interface OrgDashboardClientProps {
  org: { id: string; name: string; slug: string; description: string };
  documents: Documents[];
  organizationId: string;
  initialOrgTab: string;
  initialDocId: string | null;
  initialDocTab: string;
  members: Members[];
  activity: (ActivityLogs & { document: { name: string } | null })[];
  pageViews: {
    date: string;
    views: number;
    visitors: number;
    searches: number;
  }[];
  topPages: { doc: string; views: number }[];
  analyticsKpis: {
    label: string;
    value: string;
    change: string;
    up: boolean;
  }[];
}

export function OrgDashboardClient({
  org,
  documents,
  organizationId,
  initialOrgTab,
  initialDocId,
  initialDocTab,
  members,
  activity,
  pageViews,
  topPages,
  analyticsKpis,
}: OrgDashboardClientProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    initialDocId,
  );
  const [orgTab, setOrgTab] = useState<OrgTab>(initialOrgTab as OrgTab);
  const [docTab, setDocTab] = useState<DocTab>(initialDocTab as DocTab);

  const selectedDoc = documents.find((d) => d.id === selectedDocId) ?? null;

  const navigate = useCallback(
    (params: { orgTab?: string; doc?: string | null; docTab?: string }) => {
      const newDoc = "doc" in params ? params.doc : selectedDocId;
      const newOrgTab = params.orgTab;
      const newDocTab = params.docTab ?? (newDoc ? docTab : undefined);

      if (newOrgTab && newOrgTab !== "overview") {
        router.push(`/${organizationId}/${newOrgTab}`);
      } else if (newDoc) {
        const sp = new URLSearchParams();
        sp.set("doc", newDoc);
        if (newDocTab) sp.set("docTab", newDocTab);
        router.push(`/${organizationId}?${sp.toString()}`);
      } else {
        router.push(`/${organizationId}`);
      }
    },
    [router, organizationId, selectedDocId, docTab],
  );

  const handleSelectDoc = (id: string | null) => {
    setSelectedDocId(id);
    if (id) {
      setDocTab("pages");
      navigate({ doc: id, docTab: "pages" });
    } else {
      navigate({ doc: null });
    }
  };

  const handleOrgTab = (t: OrgTab) => {
    setSelectedDocId(null);
    setOrgTab(t);
    navigate({ orgTab: t });
  };

  const handleDocTab = (t: DocTab) => {
    setDocTab(t);
    navigate({ docTab: t });
  };

  const activeTabLabel = selectedDoc
    ? (DOC_NAV.find((t) => t.value === docTab)?.label ?? "")
    : orgTab === "overview"
      ? null
      : (ORG_NAV.find((t) => t.value === orgTab)?.label ?? "");

  return (
    <div className="flex h-screen bg-[#0a0a0b] text-white overflow-hidden">
      <Sidebar
        org={org}
        documents={documents}
        organizationId={organizationId}
        selectedDocId={selectedDocId}
        onSelectDoc={handleSelectDoc}
        orgTab={orgTab}
        onOrgTab={handleOrgTab}
        docTab={docTab}
        onDocTab={handleDocTab}
        mobileOpen={sidebarOpen}
        onMobileClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex items-center h-12 px-4 border-b border-white/[0.06] bg-[#0a0a0b] shrink-0 gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <MobileMenuButton onClick={() => setSidebarOpen(true)} />

            <nav className="flex items-center gap-1.5 text-sm text-white/40 min-w-0 overflow-hidden">
              <span
                className={cn(
                  "font-mono font-medium shrink-0 cursor-pointer transition-colors",
                  !selectedDoc && orgTab === "overview"
                    ? "text-white/90"
                    : "hover:text-white/80",
                )}
                onClick={() => {
                  handleSelectDoc(null);
                  handleOrgTab("overview");
                }}
              >
                {org.slug}
              </span>

              {selectedDoc && (
                <>
                  <ChevronRight size={12} className="shrink-0 text-white/20" />
                  <button
                    onClick={() => handleSelectDoc(null)}
                    className="truncate max-w-[160px] hover:text-white/80 transition-colors font-mono hidden sm:block"
                  >
                    {selectedDoc.name}
                  </button>
                </>
              )}

              {activeTabLabel && (
                <>
                  <ChevronRight size={12} className="shrink-0 text-white/20" />
                  <span className="text-white/90 truncate hidden sm:block">
                    {activeTabLabel}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="hidden md:flex items-center justify-center flex-1 max-w-xs">
            <SearchBar
              className="w-full"
              documents={documents}
              onSelectDoc={handleSelectDoc}
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {selectedDoc && (
              <a
                href={`/preview/${organizationId}/${selectedDoc.id}`}
                target="_blank"
                rel="noreferrer"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium text-white/70 border border-white/10 hover:border-white/25 hover:text-white/90 transition-colors"
              >
                <Eye size={13} />
                Preview
              </a>
            )}
            {selectedDoc && (
              <a
                href={`/${organizationId}/documents/${selectedDoc.id}`}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium bg-white text-black hover:bg-white/90 transition-colors"
              >
                Edit
              </a>
            )}
            <button
              className="p-2 rounded text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors"
              title="Notifications"
            >
              <Bell size={15} />
            </button>
            <button
              className="p-2 rounded text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors"
              title="Settings"
            >
              <Settings size={15} />
            </button>
            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white/80 ml-1 shrink-0">
              {org.name[0]?.toUpperCase() ?? "?"}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto min-h-0">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
            <div className="md:hidden mb-4">
              <SearchBar documents={documents} onSelectDoc={handleSelectDoc} />
            </div>

            {selectedDoc ? (
              <div>
                <DocHeader
                  doc={selectedDoc}
                  organizationId={organizationId}
                  onEdit={() => {
                    window.location.href = `/${organizationId}/documents/${selectedDoc.id}`;
                  }}
                />
                {docTab === "pages" && <DocPages doc={selectedDoc} />}
                {docTab === "analytics" && <DocAnalytics doc={selectedDoc} />}
                {docTab === "workflows" && <DocWorkflows doc={selectedDoc} />}
                {docTab === "settings" && <DocSettings doc={selectedDoc} />}
              </div>
            ) : (
              <div>
                {orgTab === "overview" && (
                  <OrgOverview
                    org={org}
                    documents={documents}
                    organizationId={organizationId}
                    onSelectDoc={handleSelectDoc}
                    pageViews={pageViews}
                  />
                )}
                {orgTab === "activity" && <OrgActivity activity={activity} />}
                {orgTab === "analytics" && (
                  <OrgAnalytics
                    pageViews={pageViews}
                    topPages={topPages}
                    kpis={analyticsKpis}
                  />
                )}
                {orgTab === "teams" && <OrgTeams members={members} />}
                {orgTab === "workflows" && <OrgWorkflows />}
                {orgTab === "settings" && <OrgSettings />}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
