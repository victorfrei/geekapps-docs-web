import { notFound } from "next/navigation";
import { getOrganization } from "@/lib/data/organizations";
import { NewDocumentClient } from "./NewDocumentClient";

export default async function NewDocumentPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const org = await getOrganization(organizationId);
  if (!org) notFound();

  return <NewDocumentClient org={org} />;
}
