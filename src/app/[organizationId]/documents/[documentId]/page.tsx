import { notFound } from "next/navigation";
import { DocSiteEditorPage } from "@/components/doc-site/DocSiteEditorPage";
import { getOrganization, getProject } from "@/lib/mock-data";

export default async function ProjectManagementPage({
  params,
}: {
  params: Promise<{ organizationId: string; documentId: string }>;
}) {
  const { organizationId, documentId } = await params;
  const organization = getOrganization(organizationId);
  const project = getProject(organizationId, documentId);

  if (!organization || !project) notFound();

  return (
    <DocSiteEditorPage organizationId={organizationId} projectId={documentId} />
  );
}
