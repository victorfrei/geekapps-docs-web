import { notFound } from "next/navigation";
import { DocSiteViewerPage } from "@/components/doc-site/DocSiteViewerPage";
import { getDocumentBySubdomain } from "@/lib/data/documents";
import { buildDocSiteInitialData } from "@/lib/data/doc-site-initial-data";

export default async function SubdomainPage({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  const document = await getDocumentBySubdomain(subdomain);

  if (!document) notFound();

  const initialData = buildDocSiteInitialData(document, "published");

  return (
    <DocSiteViewerPage projectId={document.id} initialData={initialData} />
  );
}
