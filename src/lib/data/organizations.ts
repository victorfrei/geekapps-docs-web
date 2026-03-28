import { prisma } from "@/lib/prisma";

export async function getOrganization(id: string) {
  return prisma.organizations.findUnique({
    where: { id },
    include: {
      documents: {
        include: { pages: { orderBy: { order: "asc" } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function getOrganizationBySlug(slug: string) {
  return prisma.organizations.findUnique({
    where: { slug },
    include: { documents: true },
  });
}

export async function listOrganizations() {
  return prisma.organizations.findMany({
    include: { documents: true },
    orderBy: { createdAt: "asc" },
  });
}
