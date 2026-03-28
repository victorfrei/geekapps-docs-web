import { listOrganizations } from "@/lib/data/organizations";
import { OrganizationsClient } from "./OrganizationsClient";

export default async function OrganizationsPage() {
  const orgs = await listOrganizations();
  return <OrganizationsClient orgs={orgs} />;
}
