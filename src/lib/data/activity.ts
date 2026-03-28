import { prisma } from "@/lib/prisma";

export async function getOrgActivity(organizationId: string, limit = 20) {
  return prisma.activityLogs.findMany({
    where: { organizationId },
    include: { document: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
