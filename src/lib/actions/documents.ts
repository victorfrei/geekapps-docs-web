"use server";

import { redirect } from "next/navigation";
import type { DocSiteConfig } from "@/lib/doc-site-types";
import { prisma } from "@/lib/prisma";

export async function createDocument(formData: FormData) {
  const organizationId = (formData.get("organizationId") as string | null)?.trim();
  const name = (formData.get("name") as string | null)?.trim();
  const description = (formData.get("description") as string | null)?.trim() ?? "";
  const subdomain = (formData.get("subdomain") as string | null)?.trim() || null;
  const environment = (formData.get("environment") as string | null) === "Production" ? "Production" : "Sandbox";

  if (!organizationId || !name) throw new Error("Nome obrigatório");

  if (subdomain) {
    if (!/^[a-z0-9-]+$/.test(subdomain)) throw new Error("Subdomínio inválido");
    const existing = await prisma.documents.findUnique({ where: { subdomain } });
    if (existing) throw new Error("Subdomínio já em uso");
  }

  const doc = await prisma.documents.create({
    data: {
      name,
      description,
      subdomain: subdomain || undefined,
      environment: environment as "Sandbox" | "Production",
      organizationId,
      config: {
        logoText: name,
        baseSlug: subdomain ?? name.toLowerCase().replace(/\s+/g, "-"),
        header: { tabs: [], actionButtons: [] },
        navbar: [],
        pages: {},
        footer: { logoText: name, columns: [], socials: [], legalLinks: [], copyright: "" },
      } satisfies Partial<DocSiteConfig>,
    },
  });

  redirect(`/${organizationId}/documents/${doc.id}`);
}

export async function publishDocument(
  documentId: string,
): Promise<{ publishedAt: string }> {
  // Snapshot current draft config → configPublished
  // Snapshot current page content → published
  const document = await prisma.documents.findUnique({
    where: { id: documentId },
    include: { pages: true },
  });

  if (!document) throw new Error(`Document ${documentId} not found`);

  await Promise.all([
    // Snapshot config
    prisma.documents.update({
      where: { id: documentId },
      data: { configPublished: document.config ?? {} },
    }),
    // Snapshot all pages
    ...document.pages.map((page) =>
      prisma.pages.update({
        where: { id: page.id },
        data: { published: page.content ?? [] },
      }),
    ),
  ]);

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
