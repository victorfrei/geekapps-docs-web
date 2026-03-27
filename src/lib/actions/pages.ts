"use server";

import type { EditorBlock } from "@/contexts/EditorManager";
import { prisma } from "@/lib/prisma";

export async function savePageContent(
  pageId: string,
  blocks: EditorBlock[],
): Promise<{ savedAt: string }> {
  await prisma.pages.update({
    where: { id: pageId },
    data: { content: blocks },
  });
  return { savedAt: new Date().toISOString() };
}
