"use client";

import { DocSiteProvider } from "@/contexts/DocSiteContext";
import { DocSiteEditor } from "./DocSiteEditor";

export function DocSiteEditorPage({
  organizationId,
  projectId,
}: {
  organizationId: string;
  projectId: string;
}) {
  return (
    <DocSiteProvider projectId={projectId}>
      <DocSiteEditor organizationId={organizationId} projectId={projectId} />
    </DocSiteProvider>
  );
}
