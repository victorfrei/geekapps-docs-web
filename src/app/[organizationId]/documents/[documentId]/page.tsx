import { notFound } from "next/navigation";
import { DocSiteEditorPage } from "@/components/doc-site/DocSiteEditorPage";
import { getDocument } from "@/lib/data/documents";
import { buildDocSiteInitialData } from "@/lib/data/doc-site-initial-data";
import { getOrganization } from "@/lib/data/organizations";

export default async function ProjectManagementPage({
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

  const initialData = buildDocSiteInitialData(document, "content");

  return (
    <DocSiteEditorPage
      organizationId={organizationId}
      projectId={documentId}
      initialData={initialData}
    />
  );
}
