import { notFound } from "next/navigation";
import { DocSiteViewerPage } from "@/components/doc-site/DocSiteViewerPage";
import { getDocument } from "@/lib/data/documents";
import { buildDocSiteInitialData } from "@/lib/data/doc-site-initial-data";
import { getOrganization } from "@/lib/data/organizations";

export default async function ProjectPreviewPage({
  params,
}: {
  params: Promise<{ organizationId: string; documentId: string }>;
}) {
  const { organizationId, documentId } = await params;
  const [organization, document] = await Promise.all([
    getOrganization(organizationId),
    getDocument(organizationId, documentId),
  ]);

  if (!organization || !document) notFound();

  // Preview shows draft content (not published snapshot)
  const initialData = buildDocSiteInitialData(document, "content");

  return <DocSiteViewerPage projectId={documentId} initialData={initialData} />;
}
