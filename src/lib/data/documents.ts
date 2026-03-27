import { prisma } from "@/lib/prisma";

const documentWithPages = {
  include: {
    pages: {
      orderBy: { order: "asc" as const },
    },
  },
};

// Used by dashboard editor pages: /{organizationId}/documents/{documentId}
export async function getDocument(organizationId: string, documentId: string) {
  return prisma.documents.findFirst({
    where: { id: documentId, organizationId },
    ...documentWithPages,
  });
}

// Used by subdomain routing: /s/[subdomain] — no organizationId needed
export async function getDocumentBySubdomain(subdomain: string) {
  return prisma.documents.findUnique({
    where: { subdomain },
    include: {
      organization: true,
      ...documentWithPages.include,
    },
  });
}

// Used by custom domain routing
export async function getDocumentByDomain(domain: string) {
  return prisma.documents.findUnique({
    where: { domain },
    include: {
      organization: true,
      ...documentWithPages.include,
    },
  });
}
