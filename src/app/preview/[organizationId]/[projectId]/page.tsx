import { notFound } from "next/navigation";
import { DocSiteViewerPage } from "@/components/doc-site/DocSiteViewerPage";
import { getOrganization, getProject } from "@/lib/mock-data";

export default async function ProjectPreviewPage({
  params,
}: {
  params: Promise<{ organizationId: string; projectId: string }>;
}) {
  const { organizationId, projectId } = await params;
  const organization = getOrganization(organizationId);
  const project = getProject(organizationId, projectId);

  if (!organization || !project) {
    notFound();
  }

  return <DocSiteViewerPage projectId={projectId} />;
}
