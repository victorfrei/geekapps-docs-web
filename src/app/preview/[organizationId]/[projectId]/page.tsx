import { notFound } from "next/navigation";
import { DocSiteViewerPage } from "@/components/doc-site/DocSiteViewerPage";
import { getDocument } from "@/lib/data/documents";
import { buildDocSiteInitialData } from "@/lib/data/doc-site-initial-data";
import { getOrganization } from "@/lib/data/organizations";

export default async function ProjectPreviewPage({
  params,
}: {
  params: Promise<{ organizationId: string; projectId: string }>;
}) {
  const { organizationId, projectId } = await params;
  const [organization, document] = await Promise.all([
    getOrganization(organizationId),
    getDocument(organizationId, projectId),
  ]);

  if (!organization || !document) notFound();

  const initialData = buildDocSiteInitialData(document, "content");

  return <DocSiteViewerPage projectId={projectId} initialData={initialData} />;
}
