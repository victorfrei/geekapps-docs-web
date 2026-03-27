import { notFound } from "next/navigation";
import { OrgDashboardClient } from "@/components/dashboard/OrgDashboardClient";
import { listOrganizations, getOrganization } from "@/lib/data/organizations";
import type { Organization } from "@/lib/types";

// Map DB organization to the in-memory Organization type used by the client shell
function mapOrg(
  dbOrg: Awaited<ReturnType<typeof listOrganizations>>[number],
): Organization {
  return {
    id: dbOrg.id,
    name: dbOrg.name,
    slug: dbOrg.slug,
    description: dbOrg.description,
    projects: dbOrg.documents.map((doc) => ({
      id: doc.id,
      name: doc.name,
      description: doc.description,
      environment: doc.environment as "Sandbox" | "Production",
      updatedAt: doc.updatedAt.toISOString().split("T")[0],
      baseUrl: doc.subdomain ?? doc.domain ?? "",
      versions: [],
    })),
  };
}

export default async function OrganizationsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const [dbOrg, allDbOrgs] = await Promise.all([
    getOrganization(organizationId),
    listOrganizations(),
  ]);

  if (!dbOrg) notFound();

  const organization = mapOrg(dbOrg);
  const allOrgs = allDbOrgs.map(mapOrg);

  return <OrgDashboardClient organization={organization} allOrgs={allOrgs} />;
}
