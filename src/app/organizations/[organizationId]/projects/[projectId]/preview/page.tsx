import { notFound } from "next/navigation";
import { getOrganization, getProject } from "@/lib/mock-data";
import ThemeSwitch from "@/components/ThemeSwitch";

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

  return <ThemeSwitch />;
}
