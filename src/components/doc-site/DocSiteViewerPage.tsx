"use client";

import { DocSiteProvider } from "@/contexts/DocSiteContext";
import { DocSiteViewer } from "./DocSiteViewer";

export function DocSiteViewerPage({ projectId }: { projectId: string }) {
  return (
    <DocSiteProvider projectId={projectId}>
      <DocSiteViewer />
    </DocSiteProvider>
  );
}
