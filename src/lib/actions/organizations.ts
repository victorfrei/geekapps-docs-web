"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function createOrganization(formData: FormData) {
  const name = (formData.get("name") as string | null)?.trim();
  const slug = (formData.get("slug") as string | null)?.trim();
  const description = (formData.get("description") as string | null)?.trim() ?? "";

  if (!name || !slug) throw new Error("Name and slug are required");
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("Slug may only contain lowercase letters, numbers and hyphens");

  const existing = await prisma.organizations.findUnique({ where: { slug } });
  if (existing) throw new Error("Slug already taken");

  const org = await prisma.organizations.create({
    data: { name, slug, description },
  });

  redirect(`/${org.id}`);
}
