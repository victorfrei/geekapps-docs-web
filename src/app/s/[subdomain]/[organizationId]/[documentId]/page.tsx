import { notFound } from "next/navigation";
import { DocSiteViewerPage } from "@/components/doc-site/DocSiteViewerPage";
import { getOrganization, getProject } from "@/lib/mock-data";

export default async function ProjectPreviewPage({
  params,
}: {
  params: Promise<{ organizationId: string; documentId: string }>;
}) {
  const { organizationId, documentId } = await params;
  const organization = getOrganization(organizationId);
  const project = getProject(organizationId, documentId);

  console.log(organizationId, documentId);

  if (!organization || !project) {
    notFound();
  }

  return <DocSiteViewerPage projectId={documentId} />;
}
