import { notFound } from "next/navigation";
import { DocSiteEditorPage } from "@/components/doc-site/DocSiteEditorPage";
import { getOrganization, getProject } from "@/lib/mock-data";

export default async function ProjectManagementPage({
  params,
}: {
  params: Promise<{ organizationId: string; projectId: string }>;
}) {
  const { organizationId, projectId } = await params;
  const organization = getOrganization(organizationId);
  const project = getProject(organizationId, projectId);

  if (!organization || !project) notFound();

  return <DocSiteEditorPage organizationId={organizationId} projectId={projectId} />;
}
