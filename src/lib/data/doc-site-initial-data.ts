import type { DocSiteInitialData } from "@/contexts/DocSiteContext";
import type { EditorBlock } from "@/contexts/EditorManager";
import type { DocPage, DocSiteConfig } from "@/lib/doc-site-types";

type DbDocument = {
  name: string;
  config: unknown;
  configPublished: unknown;
  pages: {
    id: string;
    slug: string;
    title: string;
    order: number;
    content: unknown;
    published: unknown;
    updatedAt: Date;
  }[];
};

/**
 * Build DocSiteInitialData from a DB document.
 * @param source "draft" for editor (config + content), "published" for viewer (configPublished + published)
 */
export function buildDocSiteInitialData(
  document: DbDocument,
  source: "draft" | "published",
): DocSiteInitialData {
  const rawConfig =
    source === "published"
      ? (document.configPublished ?? document.config ?? {})
      : (document.config ?? {});

  const dbConfig = rawConfig as Partial<DocSiteConfig>;
  const blockField = source === "published" ? "published" : "content";

  const dbPageBySlug = Object.fromEntries(
    document.pages.map((p) => [p.slug, p]),
  );

  const allNavPages = (dbConfig.navbar ?? []).flatMap((s) => s.pages ?? []);
  const configPages: Record<string, DocPage> = {};
  const pageDbIds: Record<string, string> = {};

  for (const navPage of allNavPages) {
    const dbPage = dbPageBySlug[navPage.slug];
    if (dbPage) {
      pageDbIds[navPage.id] = dbPage.id;
      configPages[navPage.id] = {
        id: navPage.id,
        slug: navPage.slug,
        title: navPage.title,
        blocks: (dbPage[blockField] as EditorBlock[] | null) ?? [],
      };
    }
  }

  const config: DocSiteConfig = {
    logoSrc: dbConfig.logoSrc ?? null,
    logoText: dbConfig.logoText ?? document.name,
    baseSlug: dbConfig.baseSlug ?? "docs",
    header: dbConfig.header ?? { tabs: [], actionButtons: [] },
    navbar: dbConfig.navbar ?? [],
    pages: configPages,
    footer: dbConfig.footer ?? {
      logoText: document.name,
      columns: [],
      socials: [],
      legalLinks: [],
      copyright: `© ${new Date().getFullYear()} GeekApps. Todos os direitos reservados.`,
    },
  };

  const lastPublishedAt =
    document.pages.find((p) => p.published !== null)?.updatedAt.toISOString() ??
    null;

  return { config, pageDbIds, lastPublishedAt };
}
