import {
  createHeaderId,
  createParamId,
  createResponseId,
  createVersionId,
  createSectionId,
  createPageId,
  jsonToFields,
} from "./field-utils";

export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type FieldType =
  | "string"
  | "number"
  | "boolean"
  | "object"
  | "array"
  | "null";

export type Field = {
  id: string;
  key: string;
  type: FieldType;
  value: string;
  description: string;
  required: boolean;
  children?: Field[];
};

export type HeaderEntry = {
  id: string;
  key: string;
  value: string;
  description: string;
  enabled: boolean;
};

export type ParamEntry = {
  id: string;
  key: string;
  value: string;
  description: string;
  required: boolean;
};

export type ResponseDefinition = {
  id: string;
  statusCode: number;
  description: string;
  body: Field[];
  bodyRaw: string;
};

export type RouteSection = {
  id: string;
  name: string;
};

export type ProjectRoute = {
  id: string;
  name: string;
  method: ApiMethod;
  path: string;
  summary: string;
  sectionId?: string;
  headers: HeaderEntry[];
  queryParams: ParamEntry[];
  pathParams: ParamEntry[];
  requestBodyDescription: string;
  requestBody: Field[];
  requestBodyRaw: string;
  responses: ResponseDefinition[];
};

export type DocPage = {
  id: string;
  name: string;
  sections: RouteSection[];
  routes: ProjectRoute[];
};

export type ProjectVersion = {
  id: string;
  name: string;
  pages: DocPage[];
};

export type Project = {
  id: string;
  name: string;
  description: string;
  environment: "Sandbox" | "Production";
  updatedAt: string;
  baseUrl: string;
  versions: ProjectVersion[];
};

export type Organization = {
  id: string;
  name: string;
  slug: string;
  description: string;
  projects: Project[];
};

// ─── Helper to build routes from legacy shape ───────────────────────────────

function buildRoute(opts: {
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
  sectionId?: string;
}): ProjectRoute {
  const pathParamNames = [...opts.path.matchAll(/\{(\w+)\}/g)].map(
    (m) => m[1],
  );

  let parsedPathParams: Record<string, string> = {};
  try {
    parsedPathParams = JSON.parse(opts.pathParams);
  } catch {
    /* empty */
  }

  return {
    id: opts.id,
    name: opts.name,
    method: opts.method,
    path: opts.path,
    summary: opts.summary,
    sectionId: opts.sectionId,
    headers: [
      {
        id: createHeaderId(),
        key: "Authorization",
        value: opts.auth === "private" ? "Bearer <token>" : "",
        description:
          opts.auth === "private" ? "Token de autenticacao" : "Rota publica",
        enabled: opts.auth === "private",
      },
      {
        id: createHeaderId(),
        key: "Content-Type",
        value: "application/json",
        description: "",
        enabled: true,
      },
    ],
    queryParams: [],
    pathParams: pathParamNames.map((name) => ({
      id: createParamId(),
      key: name,
      value: parsedPathParams[name] ?? "",
      description: "",
      required: true,
    })),
    requestBodyDescription: "",
    requestBody: jsonToFields(opts.requestBody),
    requestBodyRaw: opts.requestBody,
    responses: [
      {
        id: createResponseId(),
        statusCode: opts.responseStatus,
        description: "",
        body: jsonToFields(opts.responseBody),
        bodyRaw: opts.responseBody,
      },
    ],
  };
}

// ─── Organizations ──────────────────────────────────────────────────────────

export const organizations: Organization[] = [
  {
    id: "org-geekapps",
    name: "GeekApps",
    slug: "geekapps",
    description:
      "Produtos internos, APIs publicas e ambientes de integracao.",
    projects: [
      {
        id: "proj-core-api",
        name: "Core API",
        description:
          "API principal para apps, deploys, chaves e webhooks.",
        environment: "Sandbox",
        updatedAt: "2026-03-07",
        baseUrl: "https://sandbox.api.geekapps.com",
        versions: [
          {
            id: createVersionId(),
            name: "v1",
            pages: [
              {
                id: createPageId(),
                name: "API Reference",
                sections: [
                  { id: "sec-apps", name: "Apps" },
                  { id: "sec-webhooks", name: "Webhooks" },
                ],
                routes: [
                  buildRoute({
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
                    sectionId: "sec-apps",
                  }),
                  buildRoute({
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
                    sectionId: "sec-apps",
                  }),
                  buildRoute({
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
                    sectionId: "sec-webhooks",
                  }),
                ],
              },
            ],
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
        versions: [
          {
            id: createVersionId(),
            name: "v1",
            pages: [
              {
                id: createPageId(),
                name: "API Reference",
                sections: [{ id: "sec-invoices", name: "Invoices" }],
                routes: [
                  buildRoute({
                    id: "route-list-invoices",
                    name: "Listar invoices",
                    method: "GET",
                    path: "/v1/invoices",
                    summary: "Retorna invoices geradas por periodo.",
                    auth: "private",
                    requestBody:
                      '{\n  "from": "2026-03-01",\n  "to": "2026-03-07"\n}',
                    pathParams: "{}",
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "inv_001",\n      "amount": 1990,\n      "currency": "BRL"\n    }\n  ]\n}',
                    sectionId: "sec-invoices",
                  }),
                ],
              },
            ],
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
        versions: [
          {
            id: createVersionId(),
            name: "v1",
            pages: [
              {
                id: createPageId(),
                name: "API Reference",
                sections: [{ id: "sec-users", name: "Users" }],
                routes: [
                  buildRoute({
                    id: "route-create-user",
                    name: "Criar usuario",
                    method: "POST",
                    path: "/v1/users",
                    summary: "Cria um usuario com perfil basico e status ativo.",
                    auth: "private",
                    requestBody:
                      '{\n  "email": "ana@atlas.dev",\n  "name": "Ana"\n}',
                    pathParams: "{}",
                    responseStatus: 201,
                    responseBody:
                      '{\n  "id": "usr_001",\n  "email": "ana@atlas.dev",\n  "status": "active"\n}',
                    sectionId: "sec-users",
                  }),
                ],
              },
            ],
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
        versions: [
          {
            id: createVersionId(),
            name: "v1",
            pages: [
              {
                id: createPageId(),
                name: "API Reference",
                sections: [{ id: "sec-events", name: "Events" }],
                routes: [
                  buildRoute({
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
                    sectionId: "sec-events",
                  }),
                ],
              },
            ],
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
