import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString:
    process.env.DATABASE_URL ??
    "postgresql://postgres:mysecretpassword@localhost:5432/geekapps_docs?schema=public",
});
const prisma = new PrismaClient({ adapter });

// ─── Default DocSiteConfig ────────────────────────────────────────────────────

function makeConfig(docName: string, baseSlug: string) {
  return {
    logoSrc: null,
    logoText: docName,
    baseSlug,
    header: {
      tabs: [
        { id: "tab-docs", label: "Documentação", href: "/" },
        { id: "tab-guides", label: "Guias", href: "/guias" },
        { id: "tab-api", label: "Referência API", href: "/api" },
        { id: "tab-changelog", label: "Changelog", href: "/changelog" },
      ],
      actionButtons: [
        { id: "btn-start", label: "Começar grátis", href: "/signup", color: "emerald" },
      ],
    },
    navbar: [
      {
        id: "sec-start",
        title: "Começar",
        icon: "Rocket",
        pages: [
          { id: "page-intro", slug: "introducao", title: "Introdução", icon: "BookOpen" },
          { id: "page-install", slug: "instalacao", title: "Instalação", icon: "Package" },
        ],
      },
      {
        id: "sec-config",
        title: "Configuração",
        icon: "Settings",
        pages: [
          { id: "page-global", slug: "configuracoes-globais", title: "Configurações globais", icon: "Settings" },
        ],
      },
    ],
    pages: {},
    footer: {
      logoText: docName,
      columns: [
        {
          id: "col-produto",
          title: "Produto",
          links: [
            { id: "l-docs", label: "Documentação", href: "#" },
            { id: "l-changelog", label: "Changelog", href: "#" },
          ],
        },
      ],
      socials: [
        { id: "soc-gh", platform: "github", href: "#" },
        { id: "soc-tw", platform: "twitter", href: "#" },
      ],
      legalLinks: [
        { id: "ll-priv", label: "Privacidade", href: "#" },
        { id: "ll-terms", label: "Termos", href: "#" },
      ],
      copyright: `© ${new Date().getFullYear()} GeekApps. Todos os direitos reservados.`,
    },
  };
}

// ─── Default page blocks ──────────────────────────────────────────────────────

function introBlocks(title: string) {
  return [
    { id: "b-h1", type: "h1", content: [{ text: title }] },
    {
      id: "b-p1",
      type: "p",
      content: [{ text: "Bem-vindo à documentação. Este guia vai te ajudar a começar rapidamente." }],
    },
    { id: "b-h2", type: "h2", content: [{ text: "Recursos principais" }] },
    {
      id: "b-list",
      type: "bullet-list",
      content: [],
      items: [
        [{ text: "Editor de blocos intuitivo" }],
        [{ text: "Sistema de draft e publicação" }],
        [{ text: "Navegação editável" }],
      ],
    },
  ];
}

function installBlocks() {
  return [
    { id: "b-h1", type: "h1", content: [{ text: "Instalação" }] },
    {
      id: "b-p1",
      type: "p",
      content: [{ text: "Siga os passos abaixo para instalar e configurar." }],
    },
    { id: "b-h2", type: "h2", content: [{ text: "Instalação rápida" }] },
    { id: "b-code", type: "code", content: [{ text: "bun install\nbun dev" }] },
  ];
}

// ─── Seed ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("Seeding database...");

  // ── Organization: GeekApps ──────────────────────────────────────────────────

  const orgGeekapps = await prisma.organizations.upsert({
    where: { slug: "geekapps" },
    update: { name: "GeekApps", description: "Produtos internos, APIs publicas e ambientes de integracao." },
    create: {
      id: "org-geekapps",
      name: "GeekApps",
      slug: "geekapps",
      description: "Produtos internos, APIs publicas e ambientes de integracao.",
    },
  });

  // ── Document: Core API Docs ─────────────────────────────────────────────────

  const docCoreApi = await prisma.documents.upsert({
    where: { id: "doc-core-api" },
    update: {},
    create: {
      id: "doc-core-api",
      name: "Core API",
      description: "API principal para gestao de apps, deploys, chaves de API e webhooks.",
      environment: "Sandbox",
      subdomain: "core-api",
      config: makeConfig("Core API", "core-api"),
      organizationId: orgGeekapps.id,
    },
  });

  await prisma.pages.upsert({
    where: { documentId_slug: { documentId: docCoreApi.id, slug: "introducao" } },
    update: {},
    create: {
      id: "page-core-intro",
      slug: "introducao",
      title: "Introdução",
      order: 0,
      content: introBlocks("Core API"),
      documentId: docCoreApi.id,
    },
  });

  await prisma.pages.upsert({
    where: { documentId_slug: { documentId: docCoreApi.id, slug: "instalacao" } },
    update: {},
    create: {
      id: "page-core-install",
      slug: "instalacao",
      title: "Instalação",
      order: 1,
      content: installBlocks(),
      documentId: docCoreApi.id,
    },
  });

  // ── Document: Billing API ───────────────────────────────────────────────────

  const docBillingApi = await prisma.documents.upsert({
    where: { id: "doc-billing-api" },
    update: {},
    create: {
      id: "doc-billing-api",
      name: "Billing API",
      description: "Gestao de planos, invoices, assinaturas e metering de uso.",
      environment: "Production",
      subdomain: "billing-api",
      config: makeConfig("Billing API", "billing-api"),
      organizationId: orgGeekapps.id,
    },
  });

  await prisma.pages.upsert({
    where: { documentId_slug: { documentId: docBillingApi.id, slug: "introducao" } },
    update: {},
    create: {
      id: "page-billing-intro",
      slug: "introducao",
      title: "Introdução",
      order: 0,
      content: introBlocks("Billing API"),
      documentId: docBillingApi.id,
    },
  });

  // ── Organization: Atlas Labs ────────────────────────────────────────────────

  const orgAtlasLabs = await prisma.organizations.upsert({
    where: { slug: "atlas-labs" },
    update: { name: "Atlas Labs", description: "Times de plataforma, autenticacao e observabilidade." },
    create: {
      id: "org-atlas-labs",
      name: "Atlas Labs",
      slug: "atlas-labs",
      description: "Times de plataforma, autenticacao e observabilidade.",
    },
  });

  // ── Document: Identity API ──────────────────────────────────────────────────

  const docIdentityApi = await prisma.documents.upsert({
    where: { id: "doc-identity-api" },
    update: {},
    create: {
      id: "doc-identity-api",
      name: "Identity API",
      description: "Autenticacao, gestao de usuarios, sessoes e federacao de identidade.",
      environment: "Sandbox",
      subdomain: "identity-api",
      config: makeConfig("Identity API", "identity-api"),
      organizationId: orgAtlasLabs.id,
    },
  });

  await prisma.pages.upsert({
    where: { documentId_slug: { documentId: docIdentityApi.id, slug: "introducao" } },
    update: {},
    create: {
      id: "page-identity-intro",
      slug: "introducao",
      title: "Introdução",
      order: 0,
      content: introBlocks("Identity API"),
      documentId: docIdentityApi.id,
    },
  });

  // ── Document: Observability API ─────────────────────────────────────────────

  const docObsApi = await prisma.documents.upsert({
    where: { id: "doc-observability-api" },
    update: {},
    create: {
      id: "doc-observability-api",
      name: "Observability API",
      description: "Ingestao e consulta de eventos, traces, logs e alertas de monitoramento.",
      environment: "Production",
      subdomain: "observability-api",
      config: makeConfig("Observability API", "observability-api"),
      organizationId: orgAtlasLabs.id,
    },
  });

  await prisma.pages.upsert({
    where: { documentId_slug: { documentId: docObsApi.id, slug: "introducao" } },
    update: {},
    create: {
      id: "page-obs-intro",
      slug: "introducao",
      title: "Introdução",
      order: 0,
      content: introBlocks("Observability API"),
      documentId: docObsApi.id,
    },
  });

  console.log("Seed complete.");
  console.log("  Organizations: org-geekapps, org-atlas-labs");
  console.log("  Documents: doc-core-api, doc-billing-api, doc-identity-api, doc-observability-api");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
