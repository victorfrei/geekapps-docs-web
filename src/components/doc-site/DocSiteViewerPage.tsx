"use client";

import type { DocSiteInitialData } from "@/contexts/DocSiteContext";
import { DocSiteProvider } from "@/contexts/DocSiteContext";
import { DocSiteViewer } from "./DocSiteViewer";

export function DocSiteViewerPage({
  projectId,
  initialData,
}: {
  projectId: string;
  initialData: DocSiteInitialData;
}) {
  return (
    <DocSiteProvider projectId={projectId} initialData={initialData}>
      <DocSiteViewer />
    </DocSiteProvider>
  );
}
