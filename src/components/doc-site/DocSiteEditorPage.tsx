"use client";

import type { DocSiteInitialData } from "@/contexts/DocSiteContext";
import { DocSiteProvider } from "@/contexts/DocSiteContext";
import { DocSiteEditor } from "./DocSiteEditor";

export function DocSiteEditorPage({
  organizationId,
  projectId,
  initialData,
}: {
  organizationId: string;
  projectId: string;
  initialData: DocSiteInitialData;
}) {
  return (
    <DocSiteProvider projectId={projectId} initialData={initialData}>
      <DocSiteEditor organizationId={organizationId} projectId={projectId} />
    </DocSiteProvider>
  );
}
