"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon, ChevronRightIcon } from "lucide-react";
import type {
  Organization,
  Project,
  ProjectRoute,
  ProjectVersion,
  RouteSection,
  HeaderEntry,
  ParamEntry,
  Field,
  ResponseDefinition,
} from "@/lib/mock-data";
import { loadProject } from "@/lib/project-store";

// ─── Types ──────────────────────────────────────────────────────────────────────

type CodeLang = "curl" | "node" | "python" | "php" | "go";

const LANGUAGES: { id: CodeLang; label: string }[] = [
  { id: "curl", label: "cURL" },
  { id: "node", label: "Node" },
  { id: "python", label: "Python" },
  { id: "php", label: "PHP" },
  { id: "go", label: "Go" },
];

const METHOD_COLOR: Record<string, { text: string; bg: string; border: string }> = {
  GET: { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30" },
  POST: { text: "text-sky-400", bg: "bg-sky-500/10", border: "border-sky-500/30" },
  PUT: { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" },
  PATCH: { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" },
  DELETE: { text: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/30" },
};

const HTTP_STATUS_TEXT: Record<number, string> = {
  200: "OK", 201: "Created", 202: "Accepted", 204: "No Content",
  301: "Moved Permanently", 302: "Found", 304: "Not Modified",
  400: "Bad Request", 401: "Unauthorized", 403: "Forbidden",
  404: "Not Found", 405: "Method Not Allowed", 409: "Conflict",
  410: "Gone", 422: "Unprocessable Entity", 429: "Too Many Requests",
  500: "Internal Server Error", 502: "Bad Gateway",
  503: "Service Unavailable", 504: "Gateway Timeout",
};

function statusColor(code: number) {
  if (code >= 200 && code < 300) return "text-emerald-400";
  if (code >= 400 && code < 500) return "text-rose-400";
  if (code >= 500) return "text-orange-400";
  return "text-white/70";
}

function buildRequestUrl(baseUrl: string, path: string, queryParams: ParamEntry[]): string {
  const valid = queryParams.filter((p) => p.key);
  if (valid.length === 0) return `${baseUrl}${path}`;
  const qs = valid
    .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value || "{value}")}`)
    .join("&");
  return `${baseUrl}${path}?${qs}`;
}

// ─── Code generators ─────────────────────────────────────────────────────────────

function generateCurl(method: string, url: string, headers: HeaderEntry[], body: string): string {
  const hdrs = headers.filter((h) => h.enabled && h.key);
  const lines = [
    `curl --request ${method} \\`,
    `  --url '${url}'`,
    ...hdrs.map((h) => `  --header '${h.key}: ${h.value}'`),
    ...(body.trim() && method !== "GET" ? [`  --data '${body}'`] : []),
  ];
  return lines.join(" \\\n");
}

function generateNode(method: string, url: string, headers: HeaderEntry[], body: string): string {
  const hdrs = headers.filter((h) => h.enabled && h.key);
  const lines = [`const response = await fetch('${url}', {`, `  method: '${method}',`];
  if (hdrs.length > 0) {
    lines.push("  headers: {");
    for (const h of hdrs) lines.push(`    '${h.key}': '${h.value}',`);
    lines.push("  },");
  }
  if (body.trim() && method !== "GET") lines.push(`  body: \`${body}\`,`);
  lines.push("});", "", "const data = await response.json();", "console.log(data);");
  return lines.join("\n");
}

function generatePython(method: string, url: string, headers: HeaderEntry[], body: string): string {
  const hdrs = headers.filter((h) => h.enabled && h.key);
  const lines = ["import requests", ""];
  if (hdrs.length > 0) {
    lines.push("headers = {");
    for (const h of hdrs) lines.push(`    "${h.key}": "${h.value}",`);
    lines.push("}", "");
  }
  const hasBody = body.trim() && method !== "GET";
  if (hasBody) lines.push(`payload = ${body}`, "");
  lines.push(`response = requests.${method.toLowerCase()}(`);
  lines.push(`    "${url}",`);
  if (hdrs.length > 0) lines.push("    headers=headers,");
  if (hasBody) lines.push("    json=payload,");
  lines.push(")", "", "print(response.json())");
  return lines.join("\n");
}

function generatePHP(method: string, url: string, headers: HeaderEntry[], body: string): string {
  const hdrs = headers.filter((h) => h.enabled && h.key);
  const lines = [
    "<?php",
    "$ch = curl_init();",
    "",
    `curl_setopt($ch, CURLOPT_URL, '${url}');`,
    "curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);",
    `curl_setopt($ch, CURLOPT_CUSTOMREQUEST, '${method}');`,
  ];
  if (hdrs.length > 0) {
    lines.push("", "curl_setopt($ch, CURLOPT_HTTPHEADER, [");
    for (const h of hdrs) lines.push(`    '${h.key}: ${h.value}',`);
    lines.push("]);");
  }
  if (body.trim() && method !== "GET") {
    lines.push("", `curl_setopt($ch, CURLOPT_POSTFIELDS, '${body}');`);
  }
  lines.push("", "$response = curl_exec($ch);", "curl_close($ch);", "", "echo $response;");
  return lines.join("\n");
}

function generateGo(method: string, url: string, headers: HeaderEntry[], body: string): string {
  const hdrs = headers.filter((h) => h.enabled && h.key);
  const hasBody = body.trim() && method !== "GET";
  const imports = ["fmt", "io", "net/http"];
  if (hasBody) imports.push("strings");
  imports.sort();
  const lines = [
    "package main",
    "",
    "import (",
    ...imports.map((i) => `    "${i}"`),
    ")",
    "",
    "func main() {",
  ];
  if (hasBody) {
    lines.push(`    body := strings.NewReader(\`${body}\`)`);
    lines.push(`    req, _ := http.NewRequest("${method}", "${url}", body)`);
  } else {
    lines.push(`    req, _ := http.NewRequest("${method}", "${url}", nil)`);
  }
  for (const h of hdrs) {
    lines.push(`    req.Header.Set("${h.key}", "${h.value}")`);
  }
  lines.push(
    "",
    "    resp, _ := http.DefaultClient.Do(req)",
    "    defer resp.Body.Close()",
    "",
    "    data, _ := io.ReadAll(resp.Body)",
    "    fmt.Println(string(data))",
    "}",
  );
  return lines.join("\n");
}

function generateCode(lang: CodeLang, method: string, url: string, headers: HeaderEntry[], body: string): string {
  switch (lang) {
    case "curl": return generateCurl(method, url, headers, body);
    case "node": return generateNode(method, url, headers, body);
    case "python": return generatePython(method, url, headers, body);
    case "php": return generatePHP(method, url, headers, body);
    case "go": return generateGo(method, url, headers, body);
  }
}

// ─── Field renderer ──────────────────────────────────────────────────────────────

function renderFieldType(type: string) {
  const colors: Record<string, string> = {
    string: "text-amber-400",
    number: "text-sky-400",
    boolean: "text-purple-400",
    object: "text-white/50",
    array: "text-white/50",
    null: "text-white/30",
  };
  return <span className={`text-[11px] font-mono ${colors[type] ?? "text-white/50"}`}>{type}</span>;
}

function FieldRow({ field, depth = 0 }: { field: Field; depth?: number }) {
  const [open, setOpen] = useState(true);
  const hasChildren = field.children && field.children.length > 0;

  return (
    <div>
      <div
        className="flex items-start gap-2 py-2 border-b border-white/4"
        style={{ paddingLeft: depth * 20 + 16 }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="mt-0.5 text-white/25 hover:text-white/60 transition-colors"
          >
            <ChevronRightIcon className={`size-3 transition-transform ${open ? "rotate-90" : ""}`} />
          </button>
        ) : (
          <span className="mt-0.5 size-3 shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[12px] text-white/80">{field.key}</span>
            {renderFieldType(field.type)}
            {field.required && (
              <span className="text-[10px] text-rose-400 font-medium">required</span>
            )}
          </div>
          {field.description && (
            <p className="mt-0.5 text-[12px] text-white/35">{field.description}</p>
          )}
        </div>
      </div>
      {hasChildren && open && (
        <div>
          {field.children!.map((child) => (
            <FieldRow key={child.id} field={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Code block ─────────────────────────────────────────────────────────────────

function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="relative rounded-lg bg-[#0a0a0b] border border-white/6 overflow-hidden">
      {label && (
        <div className="px-4 py-2 border-b border-white/6 flex items-center justify-between">
          <span className="text-[11px] text-white/35 font-medium uppercase tracking-wider">{label}</span>
          <button
            type="button"
            onClick={copy}
            className="text-[11px] text-white/30 hover:text-white/60 transition-colors"
          >
            {copied ? "Copiado!" : "Copiar"}
          </button>
        </div>
      )}
      {!label && (
        <button
          type="button"
          onClick={copy}
          className="absolute top-3 right-3 text-[11px] text-white/30 hover:text-white/60 transition-colors"
        >
          {copied ? "Copiado!" : "Copiar"}
        </button>
      )}
      <pre className="overflow-x-auto p-4 text-[12px] leading-relaxed text-white/70 font-mono whitespace-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ─── Endpoint section ─────────────────────────────────────────────────────────

function EndpointSection({
  route,
  baseUrl,
  sectionName,
  activeLang,
  setActiveLang,
  observerRef,
}: {
  route: ProjectRoute;
  baseUrl: string;
  sectionName: string | null;
  activeLang: CodeLang;
  setActiveLang: (l: CodeLang) => void;
  observerRef: (el: HTMLElement | null, routeId: string) => void;
}) {
  const { text, bg, border } = METHOD_COLOR[route.method] ?? METHOD_COLOR.GET;
  const url = buildRequestUrl(baseUrl, route.path, route.queryParams);
  const code = generateCode(activeLang, route.method, url, route.headers, route.requestBodyRaw);
  const [activeResponseId, setActiveResponseId] = useState(route.responses[0]?.id ?? "");
  const activeResponse = route.responses.find((r) => r.id === activeResponseId) ?? route.responses[0];
  const ref = useRef<HTMLElement | null>(null);

  function setRef(el: HTMLElement | null) {
    ref.current = el;
    observerRef(el, route.id);
  }

  const hasHeaders = route.headers.some((h) => h.enabled && h.key);
  const hasQueryParams = route.queryParams.some((p) => p.key);
  const hasPathParams = route.pathParams.some((p) => p.key);
  const hasBody = route.requestBodyRaw.trim() && route.method !== "GET";

  return (
    <section
      ref={setRef}
      id={`route-${route.id}`}
      className="scroll-mt-8 border-b border-white/6 py-12"
    >
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span
            className={`rounded-md px-2.5 py-1 font-mono text-[12px] font-bold border ${text} ${bg} ${border}`}
          >
            {route.method}
          </span>
          <code className="font-mono text-[15px] text-white/80">{route.path}</code>
        </div>
        <h2 className="text-[22px] font-semibold text-white mb-2">{route.name}</h2>
        {route.summary && (
          <p className="text-[14px] text-white/50 leading-relaxed">{route.summary}</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: docs */}
        <div className="space-y-7">
          {/* Headers */}
          {hasHeaders && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/30 mb-3">
                Headers
              </h3>
              <div className="rounded-xl border border-white/6 overflow-hidden">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-white/6 bg-white/2">
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Chave</th>
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Valor</th>
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Descrição</th>
                    </tr>
                  </thead>
                  <tbody>
                    {route.headers
                      .filter((h) => h.enabled && h.key)
                      .map((h) => (
                        <tr key={h.id} className="border-b border-white/4 last:border-0">
                          <td className="px-4 py-2.5 font-mono text-white/70">{h.key}</td>
                          <td className="px-4 py-2.5 font-mono text-amber-400/80">{h.value}</td>
                          <td className="px-4 py-2.5 text-white/35">{h.description}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Path params */}
          {hasPathParams && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/30 mb-3">
                Path Parameters
              </h3>
              <div className="rounded-xl border border-white/6 overflow-hidden">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-white/6 bg-white/2">
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Parâmetro</th>
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Exemplo</th>
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Descrição</th>
                    </tr>
                  </thead>
                  <tbody>
                    {route.pathParams
                      .filter((p) => p.key)
                      .map((p) => (
                        <tr key={p.id} className="border-b border-white/4 last:border-0">
                          <td className="px-4 py-2.5 font-mono text-white/70">
                            {p.key}
                            {p.required && <span className="ml-1.5 text-[10px] text-rose-400">*</span>}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-amber-400/80">{p.value}</td>
                          <td className="px-4 py-2.5 text-white/35">{p.description}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Query params */}
          {hasQueryParams && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/30 mb-3">
                Query Parameters
              </h3>
              <div className="rounded-xl border border-white/6 overflow-hidden">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-white/6 bg-white/2">
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Parâmetro</th>
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Exemplo</th>
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Obrigatório</th>
                      <th className="text-left px-4 py-2.5 text-white/30 font-medium">Descrição</th>
                    </tr>
                  </thead>
                  <tbody>
                    {route.queryParams
                      .filter((p) => p.key)
                      .map((p) => (
                        <tr key={p.id} className="border-b border-white/4 last:border-0">
                          <td className="px-4 py-2.5 font-mono text-white/70">{p.key}</td>
                          <td className="px-4 py-2.5 font-mono text-amber-400/80">{p.value}</td>
                          <td className="px-4 py-2.5">
                            {p.required ? (
                              <span className="text-[10px] text-rose-400 font-medium">Sim</span>
                            ) : (
                              <span className="text-[11px] text-white/25">—</span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-white/35">{p.description}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Request body */}
          {hasBody && route.requestBody.length > 0 && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/30 mb-3">
                Request Body
              </h3>
              {route.requestBodyDescription && (
                <p className="text-[13px] text-white/40 mb-3">{route.requestBodyDescription}</p>
              )}
              <div className="rounded-xl border border-white/6 overflow-hidden">
                {route.requestBody.map((field) => (
                  <FieldRow key={field.id} field={field} />
                ))}
              </div>
            </div>
          )}

          {/* Response */}
          {route.responses.length > 0 && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/30 mb-3">
                Resposta
              </h3>

              {/* Status tabs */}
              {route.responses.length > 1 && (
                <div className="flex gap-1 mb-3">
                  {route.responses.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setActiveResponseId(r.id)}
                      className={[
                        "px-3 py-1.5 rounded-md text-[12px] font-mono transition-colors border",
                        activeResponseId === r.id
                          ? `${statusColor(r.statusCode)} bg-white/5 border-white/10`
                          : "text-white/30 border-transparent hover:text-white/60",
                      ].join(" ")}
                    >
                      {r.statusCode}{" "}
                      <span className="text-[10px] font-sans opacity-70">
                        {HTTP_STATUS_TEXT[r.statusCode] ?? ""}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {activeResponse && activeResponse.body.length > 0 && (
                <div className="rounded-xl border border-white/6 overflow-hidden">
                  {activeResponse.body.map((field) => (
                    <FieldRow key={field.id} field={field} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: code */}
        <div className="space-y-4">
          {/* Language tabs */}
          <div className="flex gap-1 rounded-lg bg-white/4 p-1 w-fit">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => setActiveLang(lang.id)}
                className={[
                  "px-3 py-1.5 rounded-md text-[12px] transition-colors",
                  activeLang === lang.id
                    ? "bg-white/10 text-white"
                    : "text-white/35 hover:text-white/60",
                ].join(" ")}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <CodeBlock code={code} />

          {/* Response example */}
          {route.responses.length > 0 && (
            <div>
              <p className="text-[11px] text-white/30 font-semibold uppercase tracking-wider mb-2">
                Exemplo de resposta
              </p>
              {route.responses.length > 1 && (
                <div className="flex gap-1 mb-2">
                  {route.responses.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setActiveResponseId(r.id)}
                      className={[
                        "px-2.5 py-1 rounded text-[11px] font-mono transition-colors",
                        activeResponseId === r.id
                          ? `${statusColor(r.statusCode)} bg-white/5`
                          : "text-white/25 hover:text-white/50",
                      ].join(" ")}
                    >
                      {r.statusCode}
                    </button>
                  ))}
                </div>
              )}
              {activeResponse?.bodyRaw && (
                <CodeBlock code={activeResponse.bodyRaw} />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export function ApiDocsPreview({
  organization,
  project: projectProp,
  versionId,
}: {
  organization: Organization;
  project: Project;
  versionId?: string;
}) {
  // Prefer data saved from the editor (localStorage) over the static mock
  const project = loadProject(organization.id, projectProp.id) ?? projectProp;

  const [activeVersionId, setActiveVersionId] = useState(
    versionId ?? project.versions[0]?.id ?? "",
  );
  const [activeLang, setActiveLang] = useState<CodeLang>("curl");
  const version =
    project.versions.find((item) => item.id === activeVersionId) ??
    project.versions[0];
  const [activePageId, setActivePageId] = useState(
    version?.pages[0]?.id ?? "",
  );
  const activePage =
    version?.pages.find((page) => page.id === activePageId) ??
    version?.pages[0];
  const sections = activePage?.sections ?? [];
  const routes = activePage?.routes ?? [];
  const [activeRouteId, setActiveRouteId] = useState<string>(
    routes[0]?.id ?? "",
  );
  const elementMapRef = useRef<Map<string, HTMLElement>>(new Map());

  useEffect(() => {
    setActivePageId(version?.pages[0]?.id ?? "");
  }, [version?.id]);

  useEffect(() => {
    setActiveRouteId((current) =>
      routes.some((route) => route.id === current)
        ? current
        : (routes[0]?.id ?? ""),
    );
  }, [routes]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const routeId = entry.target.getAttribute("data-route-id");
            if (routeId) setActiveRouteId(routeId);
          }
        }
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
    );

    for (const [, el] of elementMapRef.current) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [routes]);

  function registerRef(el: HTMLElement | null, routeId: string) {
    if (el) {
      el.setAttribute("data-route-id", routeId);
      elementMapRef.current.set(routeId, el);
    }
  }

  type NavItem = {
    section: RouteSection | null;
    routes: ProjectRoute[];
  };

  const navItems: NavItem[] = [];

  for (const section of sections) {
    const sectionRoutes = routes.filter((route) => route.sectionId === section.id);
    if (sectionRoutes.length > 0) {
      navItems.push({ section, routes: sectionRoutes });
    }
  }

  const unsectioned = routes.filter(
    (route) => !route.sectionId || !sections.find((section) => section.id === route.sectionId),
  );
  if (unsectioned.length > 0) {
    navItems.push({ section: null, routes: unsectioned });
  }

  const backUrl = `/organizations/${organization.id}/projects/${project.id}`;

  return (
    <div className="min-h-screen bg-[#0a0a0b] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-white/6 bg-[#0a0a0b]/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center gap-4">
          <Link
            href={backUrl}
            className="flex items-center gap-2 text-white/35 hover:text-white/70 transition-colors"
          >
            <ArrowLeftIcon className="size-4" />
            <span className="text-[13px]">Editor</span>
          </Link>
          <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-white/30">{organization.name}</span>
            <span className="text-white/15">/</span>
            <span className="text-[13px] font-medium text-white">{project.name}</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-[11px] text-white/25 font-mono">{project.baseUrl}</span>
            <span
              className={[
                "px-2 py-0.5 rounded text-[11px] font-medium",
                project.environment === "Production"
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-amber-500/15 text-amber-400",
              ].join(" ")}
            >
              {project.environment}
            </span>
            {project.versions.length > 0 && (
              <select
                value={version?.id ?? ""}
                onChange={(e) => setActiveVersionId(e.target.value)}
                className="rounded border border-white/8 bg-white/4 px-2 py-1 text-[11px] text-white/60 outline-none"
              >
                {project.versions.map((item) => (
                  <option key={item.id} value={item.id} className="bg-[#0f0f10]">
                    {item.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto w-full px-6 flex-1 flex gap-8">
        <aside className="w-56 shrink-0 py-8">
          <nav className="sticky top-22 space-y-6">
            <div className="mb-6">
              <h1 className="text-[15px] font-semibold text-white mb-1">{project.name}</h1>
              {project.description && (
                <p className="text-[12px] text-white/35 leading-relaxed">{project.description}</p>
              )}
            </div>

            {version && version.pages.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {version.pages.map((page) => (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => setActivePageId(page.id)}
                    className={[
                      "rounded-full border px-3 py-1.5 text-[11px] transition-colors",
                      page.id === activePage?.id
                        ? "border-white/14 bg-white/8 text-white"
                        : "border-white/8 text-white/35 hover:text-white/65",
                    ].join(" ")}
                  >
                    {page.name}
                  </button>
                ))}
              </div>
            )}

            {navItems.map((item, idx) => (
              <div key={item.section?.id ?? `unsectioned-${idx}`}>
                {item.section && (
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-white/25 mb-2 px-2">
                    {item.section.name}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {item.routes.map((route) => {
                    const isActive = activeRouteId === route.id;
                    const { text } = METHOD_COLOR[route.method] ?? METHOD_COLOR.GET;
                    return (
                      <li key={route.id}>
                        <a
                          href={`#route-${route.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            document
                              .getElementById(`route-${route.id}`)
                              ?.scrollIntoView({ behavior: "smooth" });
                            setActiveRouteId(route.id);
                          }}
                          className={[
                            "flex items-center gap-2 px-2 py-1.5 rounded-md text-[12px] transition-colors",
                            isActive
                              ? "bg-white/6 text-white"
                              : "text-white/40 hover:text-white/70 hover:bg-white/3",
                          ].join(" ")}
                        >
                          <span className={`shrink-0 font-mono text-[10px] font-bold w-10 ${text}`}>
                            {route.method}
                          </span>
                          <span className="truncate">{route.name}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 py-8">
          <div className="mb-12 pb-12 border-b border-white/6">
            <div className="mb-3 flex items-center gap-2 text-[12px] text-white/25">
              <span>{project.name}</span>
              <ChevronRightIcon className="size-3" />
              <span>{activePage?.name ?? "API Reference"}</span>
            </div>
            <h1 className="text-[32px] font-bold text-white mb-3">
              {activePage?.name ?? project.name}
            </h1>
            {project.description && (
              <p className="text-[15px] text-white/50 leading-relaxed max-w-2xl">{project.description}</p>
            )}
            <div className="mt-5 flex items-center gap-3">
              <code className="text-[13px] font-mono text-white/40 bg-white/4 px-3 py-1.5 rounded-lg border border-white/6">
                {project.baseUrl}
              </code>
            </div>
          </div>

          {routes.map((route) => {
            const section = sections.find((item) => item.id === route.sectionId);
            return (
              <EndpointSection
                key={route.id}
                route={route}
                baseUrl={project.baseUrl}
                sectionName={section?.name ?? null}
                activeLang={activeLang}
                setActiveLang={setActiveLang}
                observerRef={registerRef}
              />
            );
          })}
        </main>
      </div>
    </div>
  );
}
