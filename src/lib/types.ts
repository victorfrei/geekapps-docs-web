// Shared domain types used across server and client components.
// DB-backed models use these shapes for in-memory state (editor, previews).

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

// Renamed from Project → Document in the DB, but kept as "Project" in the
// in-memory editor shape for backward compatibility with editor components.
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
