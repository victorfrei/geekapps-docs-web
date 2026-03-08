import { notFound } from "next/navigation";
import { ApiDocsPreview } from "@/components/api-docs-preview";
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

  return <ApiDocsPreview organization={organization} project={project} />;
}
