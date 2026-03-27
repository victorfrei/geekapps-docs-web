"use server";

import type { DocSiteConfig } from "@/lib/doc-site-types";
import { prisma } from "@/lib/prisma";

export async function publishDocument(
  documentId: string,
): Promise<{ publishedAt: string }> {
  const pages = await prisma.pages.findMany({ where: { documentId } });

  await Promise.all(
    pages.map((page) =>
      prisma.pages.update({
        where: { id: page.id },
        data: { published: page.content ?? [] },
      }),
    ),
  );

  return { publishedAt: new Date().toISOString() };
}

export async function updateDocumentConfig(
  documentId: string,
  config: DocSiteConfig,
): Promise<void> {
  await prisma.documents.update({
    where: { id: documentId },
    data: { config },
  });
}
