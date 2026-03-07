import { notFound } from "next/navigation";
import { ProjectApiStudio } from "@/components/project-api-studio";
import { getOrganization, getProject } from "@/lib/mock-data";

export default async function ProjectManagementPage({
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

  return <ProjectApiStudio organization={organization} project={project} />;
}
