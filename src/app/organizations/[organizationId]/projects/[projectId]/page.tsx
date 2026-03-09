import { notFound } from "next/navigation";
import { getOrganization, getProject } from "@/lib/mock-data";
import { ProjectDocEditor } from "@/components/project-doc-editor";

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

  return (
    <ProjectDocEditor
      organization={organization}
      initialProject={project}
      orgId={organizationId}
      projectId={projectId}
    />
  );
}
