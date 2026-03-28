import { notFound } from "next/navigation";
import { getOrganization } from "@/lib/data/organizations";
import { getOrgMembers } from "@/lib/data/members";
import { getOrgActivity } from "@/lib/data/activity";
import {
  getOrgPageViews,
  getTopPages,
  getOrgAnalyticsKpis,
} from "@/lib/data/analytics";
import { OrgDashboardClient } from "@/components/docs/OrgDashboardClient";

export default async function OrgPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ doc?: string; docTab?: string }>;
}) {
  const { organizationId } = await params;
  const { doc, docTab } = await searchParams;

  const org = await getOrganization(organizationId);
  if (!org) notFound();

  const [members, activity, pageViews, topPages, kpis] = await Promise.all([
    getOrgMembers(organizationId),
    getOrgActivity(organizationId),
    getOrgPageViews(organizationId, 30),
    getTopPages(organizationId, 5),
    getOrgAnalyticsKpis(organizationId),
  ]);

  return (
    <OrgDashboardClient
      org={org}
      documents={org.documents}
      organizationId={organizationId}
      initialOrgTab="overview"
      initialDocId={doc || null}
      initialDocTab={docTab || "pages"}
      members={members}
      activity={activity}
      pageViews={pageViews}
      topPages={topPages}
      analyticsKpis={kpis}
    />
  );
}
