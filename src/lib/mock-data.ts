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

export type TiptapNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
  text?: string;
};

export type TiptapDoc = {
  type: "doc";
  content: TiptapNode[];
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
  docContent?: TiptapDoc;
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
  const pathParamNames = [...opts.path.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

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
    description: "Produtos internos, APIs publicas e ambientes de integracao.",
    projects: [
      {
        id: "proj-core-api",
        name: "Core API",
        description:
          "API principal para gestao de apps, deploys, chaves de API e webhooks.",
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
                name: "Introducao",
                sections: [],
                routes: [
                  {
                    ...buildRoute({
                      id: "route-intro",
                      name: "Visao geral",
                      method: "GET",
                      path: "/v1",
                      summary:
                        "Retorna a versao atual da API e status dos servicos.",
                      auth: "public",
                      requestBody: "{}",
                      pathParams: "{}",
                      responseStatus: 200,
                      responseBody:
                        '{\n  "version": "1.0.0",\n  "status": "healthy",\n  "services": {\n    "database": "ok",\n    "cache": "ok",\n    "queue": "ok"\n  },\n  "uptime": 99.98\n}',
                    }),
                    docContent: {
                      type: "doc",
                      content: [
                        {
                          type: "heading",
                          attrs: { level: 1 },
                          content: [{ type: "text", text: "Visao geral" }],
                        },
                        {
                          type: "paragraph",
                          content: [
                            {
                              type: "text",
                              text: "Endpoint de status da API. Retorna a versao atual e a saude dos servicos internos (banco de dados, cache e fila de mensagens).",
                            },
                          ],
                        },
                        {
                          type: "endpointBlock",
                          attrs: {
                            routeId: "route-intro",
                            method: "GET",
                            path: "/v1",
                            summary:
                              "Retorna a versao atual da API e status dos servicos.",
                          },
                        },
                        {
                          type: "heading",
                          attrs: { level: 2 },
                          content: [{ type: "text", text: "Resposta" }],
                        },
                        {
                          type: "responseBlock",
                          attrs: {
                            routeId: "route-intro",
                            statusCode: 200,
                            description: "Sucesso",
                            bodyRaw:
                              '{\n  "version": "1.0.0",\n  "status": "healthy",\n  "services": {\n    "database": "ok",\n    "cache": "ok",\n    "queue": "ok"\n  },\n  "uptime": 99.98\n}',
                          },
                        },
                      ],
                    },
                  },
                ],
              },
              {
                id: createPageId(),
                name: "API Reference",
                sections: [
                  { id: "sec-apps", name: "Apps" },
                  { id: "sec-api-keys", name: "API Keys" },
                  { id: "sec-webhooks", name: "Webhooks" },
                ],
                routes: [
                  buildRoute({
                    id: "route-list-apps",
                    name: "Listar apps",
                    method: "GET",
                    path: "/v1/apps",
                    summary:
                      "Retorna todas as aplicacoes da organizacao com suporte a paginacao e filtros.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: "{}",
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "app_abc123",\n      "name": "Docs API",\n      "slug": "docs-api",\n      "environment": "production",\n      "status": "active",\n      "createdAt": "2026-01-15T10:00:00Z"\n    },\n    {\n      "id": "app_def456",\n      "name": "Admin Panel",\n      "slug": "admin-panel",\n      "environment": "sandbox",\n      "status": "active",\n      "createdAt": "2026-02-01T14:30:00Z"\n    }\n  ],\n  "meta": {\n    "page": 1,\n    "perPage": 20,\n    "total": 2,\n    "totalPages": 1\n  }\n}',
                    sectionId: "sec-apps",
                  }),
                  buildRoute({
                    id: "route-get-app",
                    name: "Buscar app",
                    method: "GET",
                    path: "/v1/apps/{appId}",
                    summary:
                      "Retorna os detalhes completos de uma aplicacao pelo ID.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: '{\n  "appId": "app_abc123"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "id": "app_abc123",\n  "name": "Docs API",\n  "slug": "docs-api",\n  "description": "API publica de documentacao",\n  "environment": "production",\n  "status": "active",\n  "plan": "pro",\n  "createdAt": "2026-01-15T10:00:00Z",\n  "updatedAt": "2026-03-01T08:22:10Z"\n}',
                    sectionId: "sec-apps",
                  }),
                  buildRoute({
                    id: "route-create-app",
                    name: "Criar app",
                    method: "POST",
                    path: "/v1/apps",
                    summary:
                      "Cria uma nova aplicacao dentro da organizacao. O slug e gerado automaticamente a partir do nome.",
                    auth: "private",
                    requestBody:
                      '{\n  "name": "Portal API",\n  "description": "API de portal de clientes",\n  "environment": "sandbox",\n  "plan": "starter"\n}',
                    pathParams: "{}",
                    responseStatus: 201,
                    responseBody:
                      '{\n  "id": "app_xyz789",\n  "name": "Portal API",\n  "slug": "portal-api",\n  "description": "API de portal de clientes",\n  "environment": "sandbox",\n  "status": "active",\n  "plan": "starter",\n  "createdAt": "2026-03-07T12:00:00Z"\n}',
                    sectionId: "sec-apps",
                  }),
                  buildRoute({
                    id: "route-update-app",
                    name: "Atualizar app",
                    method: "PATCH",
                    path: "/v1/apps/{appId}",
                    summary:
                      "Atualiza campos especificos de uma aplicacao. Apenas os campos enviados sao modificados.",
                    auth: "private",
                    requestBody:
                      '{\n  "name": "Portal API v2",\n  "description": "Nova descricao atualizada",\n  "plan": "pro"\n}',
                    pathParams: '{\n  "appId": "app_xyz789"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "id": "app_xyz789",\n  "name": "Portal API v2",\n  "slug": "portal-api",\n  "description": "Nova descricao atualizada",\n  "environment": "sandbox",\n  "status": "active",\n  "plan": "pro",\n  "updatedAt": "2026-03-07T13:45:00Z"\n}',
                    sectionId: "sec-apps",
                  }),
                  buildRoute({
                    id: "route-delete-app",
                    name: "Deletar app",
                    method: "DELETE",
                    path: "/v1/apps/{appId}",
                    summary:
                      "Remove permanentemente uma aplicacao. Esta acao nao pode ser desfeita.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: '{\n  "appId": "app_xyz789"\n}',
                    responseStatus: 204,
                    responseBody: "{}",
                    sectionId: "sec-apps",
                  }),
                  buildRoute({
                    id: "route-list-api-keys",
                    name: "Listar chaves",
                    method: "GET",
                    path: "/v1/apps/{appId}/keys",
                    summary: "Retorna todas as chaves de API de uma aplicacao.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: '{\n  "appId": "app_abc123"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "key_001",\n      "name": "Production key",\n      "prefix": "gk_prod_",\n      "lastUsedAt": "2026-03-06T09:00:00Z",\n      "createdAt": "2026-01-20T10:00:00Z"\n    }\n  ]\n}',
                    sectionId: "sec-api-keys",
                  }),
                  buildRoute({
                    id: "route-create-api-key",
                    name: "Criar chave",
                    method: "POST",
                    path: "/v1/apps/{appId}/keys",
                    summary:
                      "Gera uma nova chave de API. O valor completo so e exibido uma vez no momento da criacao.",
                    auth: "private",
                    requestBody:
                      '{\n  "name": "CI/CD Key",\n  "expiresAt": "2027-01-01T00:00:00Z"\n}',
                    pathParams: '{\n  "appId": "app_abc123"\n}',
                    responseStatus: 201,
                    responseBody:
                      '{\n  "id": "key_002",\n  "name": "CI/CD Key",\n  "key": "gk_prod_a1b2c3d4e5f6g7h8i9j0",\n  "prefix": "gk_prod_",\n  "expiresAt": "2027-01-01T00:00:00Z",\n  "createdAt": "2026-03-07T12:00:00Z"\n}',
                    sectionId: "sec-api-keys",
                  }),
                  buildRoute({
                    id: "route-list-webhooks",
                    name: "Listar webhooks",
                    method: "GET",
                    path: "/v1/apps/{appId}/webhooks",
                    summary:
                      "Lista todos os endpoints de webhook configurados para uma aplicacao.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: '{\n  "appId": "app_abc123"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "wh_001",\n      "url": "https://meuapp.com/webhooks/geekapps",\n      "events": ["app.created", "app.deleted"],\n      "status": "active",\n      "createdAt": "2026-02-10T09:00:00Z"\n    }\n  ]\n}',
                    sectionId: "sec-webhooks",
                  }),
                  buildRoute({
                    id: "route-create-webhook",
                    name: "Criar webhook",
                    method: "POST",
                    path: "/v1/apps/{appId}/webhooks",
                    summary:
                      "Registra um novo endpoint para receber eventos via webhook.",
                    auth: "private",
                    requestBody:
                      '{\n  "url": "https://meuapp.com/webhooks/geekapps",\n  "events": ["app.created", "app.updated", "app.deleted"],\n  "secret": "meu_secret_seguro"\n}',
                    pathParams: '{\n  "appId": "app_abc123"\n}',
                    responseStatus: 201,
                    responseBody:
                      '{\n  "id": "wh_002",\n  "url": "https://meuapp.com/webhooks/geekapps",\n  "events": ["app.created", "app.updated", "app.deleted"],\n  "status": "active",\n  "createdAt": "2026-03-07T12:00:00Z"\n}',
                    sectionId: "sec-webhooks",
                  }),
                  buildRoute({
                    id: "route-webhook-secret",
                    name: "Rotacionar secret",
                    method: "POST",
                    path: "/v1/apps/{appId}/webhooks/{webhookId}/rotate-secret",
                    summary:
                      "Gera um novo signing secret para o webhook. O secret antigo deixa de funcionar imediatamente.",
                    auth: "private",
                    requestBody: '{\n  "reason": "compromised"\n}',
                    pathParams:
                      '{\n  "appId": "app_abc123",\n  "webhookId": "wh_001"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "id": "wh_001",\n  "secret": "whsec_x9k2m4n7p1q3r5s8t0u6v",\n  "rotatedAt": "2026-03-07T14:00:00Z"\n}',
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
        description:
          "Gestao de planos, invoices, assinaturas e metering de uso.",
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
                sections: [
                  { id: "sec-subscriptions", name: "Subscriptions" },
                  { id: "sec-invoices", name: "Invoices" },
                  { id: "sec-plans", name: "Plans" },
                ],
                routes: [
                  buildRoute({
                    id: "route-get-subscription",
                    name: "Buscar assinatura",
                    method: "GET",
                    path: "/v1/subscriptions/{subscriptionId}",
                    summary:
                      "Retorna os dados completos de uma assinatura, incluindo plano e ciclo de cobranca.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: '{\n  "subscriptionId": "sub_001"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "id": "sub_001",\n  "planId": "plan_pro",\n  "status": "active",\n  "currentPeriodStart": "2026-03-01T00:00:00Z",\n  "currentPeriodEnd": "2026-04-01T00:00:00Z",\n  "cancelAtPeriodEnd": false,\n  "seats": 5,\n  "amount": 9900,\n  "currency": "BRL"\n}',
                    sectionId: "sec-subscriptions",
                  }),
                  buildRoute({
                    id: "route-cancel-subscription",
                    name: "Cancelar assinatura",
                    method: "POST",
                    path: "/v1/subscriptions/{subscriptionId}/cancel",
                    summary:
                      "Agenda o cancelamento da assinatura ao fim do periodo atual.",
                    auth: "private",
                    requestBody:
                      '{\n  "reason": "too_expensive",\n  "feedback": "Produto otimo mas acima do orcamento"\n}',
                    pathParams: '{\n  "subscriptionId": "sub_001"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "id": "sub_001",\n  "status": "active",\n  "cancelAtPeriodEnd": true,\n  "cancelAt": "2026-04-01T00:00:00Z"\n}',
                    sectionId: "sec-subscriptions",
                  }),
                  buildRoute({
                    id: "route-list-invoices",
                    name: "Listar invoices",
                    method: "GET",
                    path: "/v1/invoices",
                    summary:
                      "Retorna invoices do periodo especificado com dados de pagamento e status.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: "{}",
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "inv_001",\n      "number": "INV-2026-001",\n      "amount": 9900,\n      "currency": "BRL",\n      "status": "paid",\n      "paidAt": "2026-03-02T10:00:00Z",\n      "dueAt": "2026-03-01T00:00:00Z"\n    },\n    {\n      "id": "inv_002",\n      "number": "INV-2026-002",\n      "amount": 9900,\n      "currency": "BRL",\n      "status": "open",\n      "dueAt": "2026-04-01T00:00:00Z"\n    }\n  ],\n  "meta": { "total": 2 }\n}',
                    sectionId: "sec-invoices",
                  }),
                  buildRoute({
                    id: "route-list-plans",
                    name: "Listar planos",
                    method: "GET",
                    path: "/v1/plans",
                    summary:
                      "Retorna todos os planos disponiveis com limites e precos.",
                    auth: "public",
                    requestBody: "{}",
                    pathParams: "{}",
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "plan_starter",\n      "name": "Starter",\n      "amount": 2900,\n      "currency": "BRL",\n      "interval": "month",\n      "limits": { "seats": 1, "apps": 3, "requests": 10000 }\n    },\n    {\n      "id": "plan_pro",\n      "name": "Pro",\n      "amount": 9900,\n      "currency": "BRL",\n      "interval": "month",\n      "limits": { "seats": 5, "apps": 20, "requests": 100000 }\n    },\n    {\n      "id": "plan_enterprise",\n      "name": "Enterprise",\n      "amount": null,\n      "currency": "BRL",\n      "interval": "month",\n      "limits": { "seats": null, "apps": null, "requests": null }\n    }\n  ]\n}',
                    sectionId: "sec-plans",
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
        description:
          "Autenticacao, gestao de usuarios, sessoes e federacao de identidade.",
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
                sections: [
                  { id: "sec-auth", name: "Auth" },
                  { id: "sec-users", name: "Users" },
                  { id: "sec-sessions", name: "Sessions" },
                ],
                routes: [
                  buildRoute({
                    id: "route-login",
                    name: "Login",
                    method: "POST",
                    path: "/v1/auth/login",
                    summary:
                      "Autentica um usuario com email e senha. Retorna tokens de acesso e refresh.",
                    auth: "public",
                    requestBody:
                      '{\n  "email": "ana@atlas.dev",\n  "password": "senha_segura_123",\n  "rememberMe": true\n}',
                    pathParams: "{}",
                    responseStatus: 200,
                    responseBody:
                      '{\n  "accessToken": "eyJhbGciOiJSUzI1NiJ9...",\n  "refreshToken": "rt_abc123def456",\n  "expiresIn": 3600,\n  "tokenType": "Bearer",\n  "user": {\n    "id": "usr_001",\n    "email": "ana@atlas.dev",\n    "name": "Ana",\n    "role": "admin"\n  }\n}',
                    sectionId: "sec-auth",
                  }),
                  buildRoute({
                    id: "route-refresh-token",
                    name: "Renovar token",
                    method: "POST",
                    path: "/v1/auth/refresh",
                    summary:
                      "Gera um novo access token usando o refresh token. O refresh token anterior e invalidado.",
                    auth: "public",
                    requestBody: '{\n  "refreshToken": "rt_abc123def456"\n}',
                    pathParams: "{}",
                    responseStatus: 200,
                    responseBody:
                      '{\n  "accessToken": "eyJhbGciOiJSUzI1NiJ9_novo...",\n  "refreshToken": "rt_xyz789abc012",\n  "expiresIn": 3600\n}',
                    sectionId: "sec-auth",
                  }),
                  buildRoute({
                    id: "route-logout",
                    name: "Logout",
                    method: "POST",
                    path: "/v1/auth/logout",
                    summary:
                      "Invalida o token atual e todas as sessoes ativas do usuario.",
                    auth: "private",
                    requestBody: '{\n  "everywhere": false\n}',
                    pathParams: "{}",
                    responseStatus: 204,
                    responseBody: "{}",
                    sectionId: "sec-auth",
                  }),
                  buildRoute({
                    id: "route-list-users",
                    name: "Listar usuarios",
                    method: "GET",
                    path: "/v1/users",
                    summary:
                      "Retorna a lista de usuarios com suporte a busca por nome ou email.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: "{}",
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "usr_001",\n      "name": "Ana",\n      "email": "ana@atlas.dev",\n      "role": "admin",\n      "status": "active",\n      "createdAt": "2026-01-10T08:00:00Z"\n    },\n    {\n      "id": "usr_002",\n      "name": "Bruno",\n      "email": "bruno@atlas.dev",\n      "role": "developer",\n      "status": "active",\n      "createdAt": "2026-02-05T11:30:00Z"\n    }\n  ],\n  "meta": { "total": 2 }\n}',
                    sectionId: "sec-users",
                  }),
                  buildRoute({
                    id: "route-create-user",
                    name: "Criar usuario",
                    method: "POST",
                    path: "/v1/users",
                    summary:
                      "Cria um novo usuario. Um email de boas-vindas com link de ativacao e enviado automaticamente.",
                    auth: "private",
                    requestBody:
                      '{\n  "name": "Carlos",\n  "email": "carlos@atlas.dev",\n  "role": "developer",\n  "sendWelcomeEmail": true\n}',
                    pathParams: "{}",
                    responseStatus: 201,
                    responseBody:
                      '{\n  "id": "usr_003",\n  "name": "Carlos",\n  "email": "carlos@atlas.dev",\n  "role": "developer",\n  "status": "pending",\n  "createdAt": "2026-03-07T12:00:00Z"\n}',
                    sectionId: "sec-users",
                  }),
                  buildRoute({
                    id: "route-list-sessions",
                    name: "Listar sessoes",
                    method: "GET",
                    path: "/v1/users/{userId}/sessions",
                    summary:
                      "Retorna todas as sessoes ativas de um usuario, incluindo dispositivo e localizacao.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: '{\n  "userId": "usr_001"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "sess_001",\n      "device": "Chrome / macOS",\n      "ip": "189.6.100.1",\n      "location": "Sao Paulo, BR",\n      "lastActiveAt": "2026-03-07T10:00:00Z",\n      "current": true\n    }\n  ]\n}',
                    sectionId: "sec-sessions",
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
        description:
          "Ingestao e consulta de eventos, traces, logs e alertas de monitoramento.",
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
                sections: [
                  { id: "sec-events", name: "Events" },
                  { id: "sec-traces", name: "Traces" },
                  { id: "sec-alerts", name: "Alerts" },
                ],
                routes: [
                  buildRoute({
                    id: "route-ingest-event",
                    name: "Ingerir evento",
                    method: "POST",
                    path: "/v1/events",
                    summary:
                      "Envia um ou mais eventos para a plataforma de observabilidade.",
                    auth: "private",
                    requestBody:
                      '{\n  "events": [\n    {\n      "type": "deployment.finished",\n      "timestamp": "2026-03-07T12:00:00Z",\n      "source": "ci-pipeline",\n      "metadata": {\n        "appId": "app_abc123",\n        "version": "1.2.3",\n        "duration": 94\n      }\n    }\n  ]\n}',
                    pathParams: "{}",
                    responseStatus: 202,
                    responseBody: '{\n  "accepted": 1,\n  "rejected": 0\n}',
                    sectionId: "sec-events",
                  }),
                  buildRoute({
                    id: "route-list-events",
                    name: "Listar eventos",
                    method: "GET",
                    path: "/v1/events",
                    summary:
                      "Consulta eventos com filtros por tipo, fonte e intervalo de tempo.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: "{}",
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "evt_001",\n      "type": "deployment.finished",\n      "source": "ci-pipeline",\n      "timestamp": "2026-03-07T12:00:00Z",\n      "metadata": {\n        "appId": "app_abc123",\n        "version": "1.2.3",\n        "duration": 94\n      }\n    }\n  ],\n  "meta": { "total": 1 }\n}',
                    sectionId: "sec-events",
                  }),
                  buildRoute({
                    id: "route-get-trace",
                    name: "Buscar trace",
                    method: "GET",
                    path: "/v1/traces/{traceId}",
                    summary:
                      "Retorna o trace completo com todos os spans e tempos de execucao.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: '{\n  "traceId": "tr_abc123"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "id": "tr_abc123",\n  "service": "core-api",\n  "duration": 142,\n  "status": "ok",\n  "spans": [\n    {\n      "id": "sp_001",\n      "name": "HTTP GET /v1/apps",\n      "duration": 142,\n      "start": 0\n    },\n    {\n      "id": "sp_002",\n      "name": "db.query",\n      "duration": 38,\n      "start": 12\n    }\n  ]\n}',
                    sectionId: "sec-traces",
                  }),
                  buildRoute({
                    id: "route-list-alerts",
                    name: "Listar alertas",
                    method: "GET",
                    path: "/v1/alerts",
                    summary:
                      "Retorna alertas ativos e resolvidos, ordenados pelo mais recente.",
                    auth: "private",
                    requestBody: "{}",
                    pathParams: "{}",
                    responseStatus: 200,
                    responseBody:
                      '{\n  "data": [\n    {\n      "id": "alrt_001",\n      "name": "Alta taxa de erro 5xx",\n      "severity": "critical",\n      "status": "firing",\n      "firedAt": "2026-03-07T09:30:00Z",\n      "service": "core-api"\n    }\n  ]\n}',
                    sectionId: "sec-alerts",
                  }),
                  buildRoute({
                    id: "route-resolve-alert",
                    name: "Resolver alerta",
                    method: "POST",
                    path: "/v1/alerts/{alertId}/resolve",
                    summary:
                      "Marca um alerta como resolvido e registra a causa raiz.",
                    auth: "private",
                    requestBody:
                      '{\n  "note": "Escalabilidade ajustada, erro resolvido apos rollback do deploy 1.2.3"\n}',
                    pathParams: '{\n  "alertId": "alrt_001"\n}',
                    responseStatus: 200,
                    responseBody:
                      '{\n  "id": "alrt_001",\n  "status": "resolved",\n  "resolvedAt": "2026-03-07T10:15:00Z",\n  "resolvedBy": "usr_001"\n}',
                    sectionId: "sec-alerts",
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
