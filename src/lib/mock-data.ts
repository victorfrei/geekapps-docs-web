export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ProjectRoute = {
  id: string;
  name: string;
  method: ApiMethod;
  path: string;
  summary: string;
  auth: "public" | "private";
  requestBody: string;
  pathParams: string;
  responseStatus: number;
  responseBody: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  environment: "Sandbox" | "Production";
  updatedAt: string;
  baseUrl: string;
  routes: ProjectRoute[];
};

export type Organization = {
  id: string;
  name: string;
  slug: string;
  description: string;
  projects: Project[];
};

export const organizations: Organization[] = [
  {
    id: "org-geekapps",
    name: "GeekApps",
    slug: "geekapps",
    description: "Produtos internos, APIs publicas e ambientes de integracao.",
    projects: [
      {
        id: "proj-core-api",
        name: "Core API",
        description: "API principal para apps, deploys, chaves e webhooks.",
        environment: "Sandbox",
        updatedAt: "2026-03-07",
        baseUrl: "https://sandbox.api.geekapps.com",
        routes: [
          {
            id: "route-list-apps",
            name: "Listar apps",
            method: "GET",
            path: "/v1/apps",
            summary: "Lista as aplicacoes disponiveis para a organizacao.",
            auth: "private",
            requestBody: '{\n  "page": 1,\n  "limit": 20\n}',
            pathParams: "{}",
            responseStatus: 200,
            responseBody:
              '{\n  "data": [\n    {\n      "id": "app_123",\n      "name": "Docs API"\n    }\n  ],\n  "meta": {\n    "page": 1,\n    "total": 1\n  }\n}',
          },
          {
            id: "route-create-app",
            name: "Criar app",
            method: "POST",
            path: "/v1/apps",
            summary: "Cria uma nova aplicacao com nome e ambiente padrao.",
            auth: "private",
            requestBody:
              '{\n  "name": "Portal API",\n  "environment": "sandbox"\n}',
            pathParams: "{}",
            responseStatus: 201,
            responseBody:
              '{\n  "id": "app_987",\n  "name": "Portal API",\n  "environment": "sandbox"\n}',
          },
          {
            id: "route-webhook-secret",
            name: "Rotacionar secret",
            method: "POST",
            path: "/v1/webhooks/{webhookId}/rotate-secret",
            summary: "Gera um novo secret para um endpoint de webhook.",
            auth: "private",
            requestBody: '{\n  "reason": "compromised"\n}',
            pathParams: '{\n  "webhookId": "wh_123"\n}',
            responseStatus: 200,
            responseBody:
              '{\n  "id": "wh_123",\n  "secret": "whsec_new_secret"\n}',
          },
        ],
      },
      {
        id: "proj-billing-api",
        name: "Billing API",
        description: "Rotas de invoice, metering e cobranca recorrente.",
        environment: "Production",
        updatedAt: "2026-03-05",
        baseUrl: "https://billing.geekapps.com",
        routes: [
          {
            id: "route-list-invoices",
            name: "Listar invoices",
            method: "GET",
            path: "/v1/invoices",
            summary: "Retorna invoices geradas por periodo.",
            auth: "private",
            requestBody: '{\n  "from": "2026-03-01",\n  "to": "2026-03-07"\n}',
            pathParams: "{}",
            responseStatus: 200,
            responseBody:
              '{\n  "data": [\n    {\n      "id": "inv_001",\n      "amount": 1990,\n      "currency": "BRL"\n    }\n  ]\n}',
          },
        ],
      },
    ],
  },
  {
    id: "org-atlas-labs",
    name: "Atlas Labs",
    slug: "atlas-labs",
    description: "Times de plataforma, autenticacao e observabilidade.",
    projects: [
      {
        id: "proj-identity-api",
        name: "Identity API",
        description: "Gestao de usuarios, tokens e federacao.",
        environment: "Sandbox",
        updatedAt: "2026-03-04",
        baseUrl: "https://identity.atlaslabs.dev",
        routes: [
          {
            id: "route-create-user",
            name: "Criar usuario",
            method: "POST",
            path: "/v1/users",
            summary: "Cria um usuario com perfil basico e status ativo.",
            auth: "private",
            requestBody: '{\n  "email": "ana@atlas.dev",\n  "name": "Ana"\n}',
            pathParams: "{}",
            responseStatus: 201,
            responseBody:
              '{\n  "id": "usr_001",\n  "email": "ana@atlas.dev",\n  "status": "active"\n}',
          },
        ],
      },
      {
        id: "proj-observability-api",
        name: "Observability API",
        description: "Eventos, traces e integracoes de monitoramento.",
        environment: "Production",
        updatedAt: "2026-03-02",
        baseUrl: "https://obs.atlaslabs.com",
        routes: [
          {
            id: "route-list-events",
            name: "Listar eventos",
            method: "GET",
            path: "/v1/events",
            summary: "Consulta eventos recentes da plataforma.",
            auth: "private",
            requestBody: '{\n  "limit": 50\n}',
            pathParams: "{}",
            responseStatus: 200,
            responseBody:
              '{\n  "data": [\n    {\n      "id": "evt_123",\n      "type": "deployment.finished"\n    }\n  ]\n}',
          },
        ],
      },
    ],
  },
];

export function getOrganization(organizationId: string) {
  return organizations.find(
    (organization) => organization.id === organizationId,
  );
}

export function getProject(organizationId: string, projectId: string) {
  const organization = getOrganization(organizationId);

  if (!organization) {
    return null;
  }

  return (
    organization.projects.find((project) => project.id === projectId) ?? null
  );
}
