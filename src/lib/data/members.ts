import { prisma } from "@/lib/prisma";

export async function getOrgMembers(organizationId: string) {
  return prisma.members.findMany({
    where: { organizationId },
    orderBy: { createdAt: "asc" },
  });
}
