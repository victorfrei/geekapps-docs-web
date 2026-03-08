"use client";

import {
  ArrowLeftIcon,
  PlusIcon,
  Trash2Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  SearchIcon,
  ToggleLeftIcon,
  ToggleRightIcon,
  XIcon,
  GripVerticalIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import type {
  Organization,
  Project,
  ProjectRoute,
  ProjectVersion,
  RouteSection,
  DocPage,
  Field,
  HeaderEntry,
  ParamEntry,
  ResponseDefinition,
  FieldType,
} from "@/lib/mock-data";
import type { RouteEditorData } from "@/components/route-notion-editor";
import {
  createHeaderId,
  createParamId,
  createResponseId,
  createVersionId,
  createSectionId,
  createPageId,
  createEmptyField,
  jsonToFields,
  fieldsToJson,
  mergeFieldsMeta,
} from "@/lib/field-utils";

// ─── Constants ─────────────────────────────────────────────────────────────────
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
const FIELD_TYPES: FieldType[] = [
  "string",
  "number",
  "boolean",
  "object",
  "array",
  "null",
];

const METHOD_COLOR: Record<
  ProjectRoute["method"],
  { text: string; bg: string; border: string }
> = {
  GET: {
    text: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
  },
  POST: {
    text: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/30",
  },
  PUT: {
    text: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
  },
  PATCH: {
    text: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
  },
  DELETE: {
    text: "text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/30",
  },
};

const COMMON_HEADERS = [
  {
    key: "Authorization",
    value: "Bearer <token>",
    description: "Token de autenticacao JWT ou Basic",
  },
  {
    key: "Content-Type",
    value: "application/json",
    description: "Formato do body da requisicao",
  },
  {
    key: "Accept",
    value: "application/json",
    description: "Formato aceito de resposta",
  },
] as const;

const HTTP_STATUS_TEXT: Record<number, string> = {
  200: "OK",
  201: "Created",
  202: "Accepted",
  204: "No Content",
  301: "Moved Permanently",
  302: "Found",
  304: "Not Modified",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  409: "Conflict",
  410: "Gone",
  422: "Unprocessable Entity",
  429: "Too Many Requests",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

type CodeLang = "curl" | "node" | "python" | "php" | "go";

const LANGUAGES: { id: CodeLang; label: string }[] = [
  { id: "curl", label: "cURL" },
  { id: "node", label: "Node" },
  { id: "python", label: "Python" },
  { id: "php", label: "PHP" },
  { id: "go", label: "Go" },
];

type Tab = "code" | "form";
type PanelView = "history" | null;
type StudioView = "route" | "settings";

const RouteNotionEditor = dynamic(
  () =>
    import("@/components/route-notion-editor").then(
      (mod) => mod.RouteNotionEditor,
    ),
  { ssr: false },
);

// ─── Utility functions ──────────────────────────────────────────────────────────
function statusColor(code: number) {
  if (code >= 200 && code < 300) return "text-emerald-400";
  if (code >= 400 && code < 500) return "text-rose-400";
  if (code >= 500) return "text-orange-400";
  return "text-white/70";
}

function statusBg(code: number) {
  if (code >= 200 && code < 300) return "bg-emerald-400";
  if (code >= 400 && code < 500) return "bg-rose-400";
  if (code >= 500) return "bg-orange-400";
  return "bg-white/50";
}

function getStatusText(code: number): string {
  return HTTP_STATUS_TEXT[code] ?? "";
}

function buildRequestUrl(
  baseUrl: string,
  path: string,
  queryParams: ParamEntry[],
): string {
  const valid = queryParams.filter((p) => p.key);
  if (valid.length === 0) return `${baseUrl}${path}`;
  const qs = valid
    .map(
      (p) =>
        `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value || "{value}")}`,
    )
    .join("&");
  return `${baseUrl}${path}?${qs}`;
}

// ─── Code generators ────────────────────────────────────────────────────────────
function generateCurl(
  method: string,
  url: string,
  headers: HeaderEntry[],
  body: string,
): string {
  const hdrs = headers.filter((h) => h.enabled && h.key);
  const lines = [
    `curl --request ${method} \\`,
    `  --url '${url}'`,
    ...hdrs.map((h) => `  --header '${h.key}: ${h.value}'`),
    ...(body.trim() && method !== "GET" ? [`  --data '${body}'`] : []),
  ];
  return lines.join(" \\\n");
}

function generateNode(
  method: string,
  url: string,
  headers: HeaderEntry[],
  body: string,
): string {
  const hdrs = headers.filter((h) => h.enabled && h.key);
  const lines = [
    `const response = await fetch('${url}', {`,
    `  method: '${method}',`,
  ];
  if (hdrs.length > 0) {
    lines.push("  headers: {");
    for (const h of hdrs) lines.push(`    '${h.key}': '${h.value}',`);
    lines.push("  },");
  }
  if (body.trim() && method !== "GET") {
    lines.push(`  body: \`${body}\`,`);
  }
  lines.push(
    "});",
    "",
    "const data = await response.json();",
    "console.log(data);",
  );
  return lines.join("\n");
}

function generatePython(
  method: string,
  url: string,
  headers: HeaderEntry[],
  body: string,
): string {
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

function generatePHP(
  method: string,
  url: string,
  headers: HeaderEntry[],
  body: string,
): string {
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
  lines.push(
    "",
    "$response = curl_exec($ch);",
    "curl_close($ch);",
    "",
    "echo $response;",
  );
  return lines.join("\n");
}

function generateGo(
  method: string,
  url: string,
  headers: HeaderEntry[],
  body: string,
): string {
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

function generateCode(
  lang: CodeLang,
  method: string,
  url: string,
  headers: HeaderEntry[],
  body: string,
): string {
  switch (lang) {
    case "curl":
      return generateCurl(method, url, headers, body);
    case "node":
      return generateNode(method, url, headers, body);
    case "python":
      return generatePython(method, url, headers, body);
    case "php":
      return generatePHP(method, url, headers, body);
    case "go":
      return generateGo(method, url, headers, body);
  }
}

function countVersionRoutes(version: ProjectVersion): number {
  return version.pages.reduce((total, page) => total + page.routes.length, 0);
}

function createDefaultPage(name = "API Reference"): DocPage {
  return {
    id: createPageId(),
    name,
    sections: [],
    routes: [],
  };
}

function createDefaultRoute(sectionId?: string): ProjectRoute {
  const id = `route-${Date.now()}`;

  return {
    id,
    name: "Nova rota",
    method: "GET",
    path: "/v1/new-route",
    summary: "",
    sectionId,
    headers: [
      {
        id: createHeaderId(),
        key: "Authorization",
        value: "Bearer <token>",
        description: "Token de autenticacao",
        enabled: true,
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
    pathParams: [],
    requestBodyDescription: "",
    requestBody: [],
    requestBodyRaw: '{\n  "key": "value"\n}',
    responses: [
      {
        id: createResponseId(),
        statusCode: 200,
        description: "",
        body: [],
        bodyRaw: '{\n  "ok": true\n}',
      },
    ],
  };
}

// ─── Confirm Modal ─────────────────────────────────────────────────────────────
function ConfirmModal({
  title,
  description,
  confirmLabel = "Confirmar",
  dangerConfirm = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  confirmLabel?: string;
  dangerConfirm?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 4 }}
        transition={{ duration: 0.15 }}
        className="relative w-80 rounded-xl border border-white/10 bg-[#141415] p-6 shadow-2xl"
      >
        <h3 className="text-[15px] font-medium text-white">{title}</h3>
        <p className="mt-1.5 text-[13px] text-white/45">{description}</p>
        <div className="mt-5 flex gap-2 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-[12px] text-white/50 hover:text-white/80 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={[
              "px-4 py-2 rounded-lg text-[12px] font-medium transition-colors",
              dangerConfirm
                ? "bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30"
                : "bg-white/10 text-white hover:bg-white/15",
            ].join(" ")}
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Slide Panel ───────────────────────────────────────────────────────────────
function SlidePanel({
  title,
  onClose,
  children,
  width = 520,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
}) {
  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        style={{ width }}
        className="flex flex-col bg-[#0a0a0b] border-l border-white/6 h-full overflow-hidden"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/6 px-6 py-4">
          <h2 className="text-[14px] font-medium text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-white/30 hover:text-white/70 transition-colors"
          >
            <XIcon className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </motion.aside>
    </div>
  );
}

// ─── History Panel ─────────────────────────────────────────────────────────────
const MOCK_HISTORY = [
  {
    id: "h1",
    time: "hoje 14:32",
    action: "Endpoint adicionado",
    detail: "POST /v1/apps",
  },
  {
    id: "h2",
    time: "hoje 11:15",
    action: "Header atualizado",
    detail: "Authorization em Listar apps",
  },
  {
    id: "h3",
    time: "hoje 09:40",
    action: "Response 404 adicionado",
    detail: "GET /v1/apps",
  },
  {
    id: "h4",
    time: "ontem 17:22",
    action: "Versao criada",
    detail: "v1 publicada",
  },
  {
    id: "h5",
    time: "ontem 16:10",
    action: "Query param adicionado",
    detail: "limit em GET /v1/invoices",
  },
  {
    id: "h6",
    time: "ontem 14:05",
    action: "Endpoint removido",
    detail: "DELETE /v1/apps/{id}",
  },
  {
    id: "h7",
    time: "2 dias atras",
    action: "Projeto criado",
    detail: "Versao inicial",
  },
];

function HistoryPanel({ onClose }: { onClose: () => void }) {
  return (
    <SlidePanel title="Historico" onClose={onClose} width={420}>
      <div className="px-6 py-5 space-y-1">
        {MOCK_HISTORY.map((entry) => (
          <div
            key={entry.id}
            className="flex items-start gap-3 py-3 border-b border-white/5"
          >
            <div className="mt-0.5 size-1.5 rounded-full bg-white/20 shrink-0 mt-2" />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] text-white/70">{entry.action}</p>
              <p className="text-[12px] font-mono text-white/35 truncate">
                {entry.detail}
              </p>
            </div>
            <p className="shrink-0 text-[11px] text-white/25">{entry.time}</p>
          </div>
        ))}
      </div>
    </SlidePanel>
  );
}

// ─── Settings Panel ────────────────────────────────────────────────────────────
function SettingsPanel({
  name,
  baseUrl,
  environment,
  description,
  onNameChange,
  onBaseUrlChange,
  onEnvironmentChange,
  onDescriptionChange,
  onClose,
}: {
  name: string;
  baseUrl: string;
  environment: string;
  description: string;
  onNameChange: (v: string) => void;
  onBaseUrlChange: (v: string) => void;
  onEnvironmentChange: (v: string) => void;
  onDescriptionChange: (v: string) => void;
  onClose: () => void;
}) {
  return (
    <SlidePanel title="Configuracoes do projeto" onClose={onClose} width={440}>
      <div className="px-6 py-5 space-y-5">
        <div>
          <label className="block text-[11px] text-white/30 uppercase tracking-wider mb-1.5">
            Nome
          </label>
          <input
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className="w-full bg-white/5 border border-white/8 rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-white/20 transition-colors"
          />
        </div>

        <div>
          <label className="block text-[11px] text-white/30 uppercase tracking-wider mb-1.5">
            Base URL
          </label>
          <input
            value={baseUrl}
            onChange={(e) => onBaseUrlChange(e.target.value)}
            className="w-full bg-white/5 border border-white/8 rounded-lg px-3 py-2 text-[13px] font-mono text-white outline-none focus:border-white/20 transition-colors"
          />
        </div>

        <div>
          <label className="block text-[11px] text-white/30 uppercase tracking-wider mb-1.5">
            Ambiente
          </label>
          <select
            value={environment}
            onChange={(e) => onEnvironmentChange(e.target.value)}
            className="w-full bg-white/5 border border-white/8 rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-white/20 transition-colors cursor-pointer"
          >
            <option value="Sandbox" className="bg-[#0f0f10]">
              Sandbox
            </option>
            <option value="Production" className="bg-[#0f0f10]">
              Production
            </option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] text-white/30 uppercase tracking-wider mb-1.5">
            Descricao
          </label>
          <textarea
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            rows={3}
            className="w-full bg-white/5 border border-white/8 rounded-lg px-3 py-2 text-[13px] text-white outline-none focus:border-white/20 transition-colors resize-none"
          />
        </div>

        <p className="text-[11px] text-white/20">
          As alteracoes sao salvas localmente e resetam ao recarregar a pagina.
        </p>
      </div>
    </SlidePanel>
  );
}

function ProjectSettingsView({
  name,
  baseUrl,
  environment,
  description,
  onNameChange,
  onBaseUrlChange,
  onEnvironmentChange,
  onDescriptionChange,
}: {
  name: string;
  baseUrl: string;
  environment: string;
  description: string;
  onNameChange: (value: string) => void;
  onBaseUrlChange: (value: string) => void;
  onEnvironmentChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-10 py-12">
      <div className="mb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/20">
          Project Settings
        </p>
        <h1 className="mt-3 text-3xl font-medium text-white">
          Configuracao base do projeto
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-white/35">
          Defina os metadados principais usados no editor e no preview publico.
        </p>
      </div>

      <div className="space-y-8">
        <div>
          <label className="mb-2 block text-[11px] uppercase tracking-[0.18em] text-white/25">
            Nome
          </label>
          <input
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className="w-full rounded-2xl border border-white/8 bg-white/4 px-4 py-3 text-[15px] text-white outline-none transition-colors focus:border-white/18"
          />
        </div>

        <div>
          <label className="mb-2 block text-[11px] uppercase tracking-[0.18em] text-white/25">
            Base URL
          </label>
          <input
            value={baseUrl}
            onChange={(e) => onBaseUrlChange(e.target.value)}
            className="w-full rounded-2xl border border-white/8 bg-white/4 px-4 py-3 font-mono text-[14px] text-white outline-none transition-colors focus:border-white/18"
          />
        </div>

        <div>
          <label className="mb-3 block text-[11px] uppercase tracking-[0.18em] text-white/25">
            Ambiente
          </label>
          <div className="flex gap-3">
            {(["Sandbox", "Production"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onEnvironmentChange(option)}
                className={[
                  "rounded-full border px-4 py-2 text-[12px] font-medium transition-colors",
                  environment === option
                    ? option === "Production"
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                      : "border-amber-500/30 bg-amber-500/15 text-amber-400"
                    : "border-white/8 text-white/40 hover:text-white/70",
                ].join(" ")}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-[11px] uppercase tracking-[0.18em] text-white/25">
            Descricao
          </label>
          <textarea
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            rows={5}
            className="w-full resize-none rounded-2xl border border-white/8 bg-white/4 px-4 py-3 text-[14px] leading-relaxed text-white outline-none transition-colors focus:border-white/18"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Inline editable span ──────────────────────────────────────────────────────
function Editable({
  value,
  onChange,
  placeholder,
  className = "",
  mono = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  mono?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isFocused = useRef(false);

  useEffect(() => {
    if (
      ref.current &&
      !isFocused.current &&
      ref.current.textContent !== value
    ) {
      ref.current.textContent = value;
    }
  }, [value]);

  return (
    <span
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onFocus={() => {
        isFocused.current = true;
      }}
      onBlur={(e) => {
        isFocused.current = false;
        onChange(e.currentTarget.textContent ?? "");
      }}
      className={[
        "outline-none wrap-break-word",
        mono ? "font-mono" : "",
        "empty:before:content-[attr(data-placeholder)] empty:before:text-white/20",
        className,
      ].join(" ")}
    />
  );
}

// ─── Code block with line numbers ──────────────────────────────────────────────
function CodeBlock({
  code,
  maxLines = 13,
}: {
  code: string;
  maxLines?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const lines = code.split("\n");
  const visible = expanded ? lines : lines.slice(0, maxLines);
  const hasMore = lines.length > maxLines;

  return (
    <div>
      <div className="relative overflow-x-auto">
        <table className="w-full border-collapse text-[12px]">
          <tbody>
            {visible.map((line, i) => (
              <tr key={i} className="leading-relaxed">
                <td className="select-none pr-4 text-right font-mono text-white/20 w-8">
                  {i + 1}
                </td>
                <td className="font-mono text-white/60 whitespace-pre">
                  {line}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasMore && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 flex items-center gap-1 font-mono text-[11px] text-white/30 hover:text-white/60 transition-colors"
        >
          <ChevronDownIcon
            className={`size-3 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}

// ─── View tabs ─────────────────────────────────────────────────────────────────
function ViewTabs({
  id,
  active,
  onChange,
}: {
  id: string;
  active: Tab;
  onChange: (t: Tab) => void;
}) {
  return (
    <div className="flex gap-0 border-b border-white/6">
      {(["code", "form"] as Tab[]).map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onChange(t)}
          className={[
            "relative px-4 py-2.5 text-[12px] transition-colors duration-150",
            active === t ? "text-white" : "text-white/30 hover:text-white/60",
          ].join(" ")}
        >
          {t === "code" ? "Code view" : "Form view"}
          {active === t && (
            <motion.div
              layoutId={`tab-${id}`}
              className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-white/70"
            />
          )}
        </button>
      ))}
    </div>
  );
}

// ─── Method selector (pills) ───────────────────────────────────────────────────
function MethodSelector({
  value,
  onChange,
}: {
  value: ProjectRoute["method"];
  onChange: (m: ProjectRoute["method"]) => void;
}) {
  return (
    <div className="flex gap-1">
      {METHODS.map((m) => {
        const active = m === value;
        const { text, bg, border } = METHOD_COLOR[m];
        return (
          <button
            key={m}
            type="button"
            onClick={() => onChange(m)}
            className={[
              "px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold transition-all duration-150 border",
              active
                ? `${text} ${bg} ${border}`
                : "text-white/20 bg-transparent border-transparent hover:text-white/40 hover:bg-white/3",
            ].join(" ")}
          >
            {m}
          </button>
        );
      })}
    </div>
  );
}

// ─── Section wrapper ───────────────────────────────────────────────────────────
function SectionBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-[14px] font-medium text-white/80 uppercase tracking-[0.08em]">
        {title}
      </h2>
      {children}
    </section>
  );
}

// ─── Headers editor ────────────────────────────────────────────────────────────
function HeadersEditor({
  headers,
  onChange,
}: {
  headers: HeaderEntry[];
  onChange: (h: HeaderEntry[]) => void;
}) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMenu) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showMenu]);

  function updateHeader(
    id: string,
    field: keyof HeaderEntry,
    value: string | boolean,
  ) {
    onChange(headers.map((h) => (h.id === id ? { ...h, [field]: value } : h)));
  }

  function addCommonHeader(common: (typeof COMMON_HEADERS)[number]) {
    onChange([
      ...headers,
      {
        id: createHeaderId(),
        key: common.key,
        value: common.value,
        description: common.description,
        enabled: true,
      },
    ]);
    setShowMenu(false);
  }

  function addCustomHeader() {
    onChange([
      ...headers,
      {
        id: createHeaderId(),
        key: "",
        value: "",
        description: "",
        enabled: true,
      },
    ]);
    setShowMenu(false);
  }

  function removeHeader(id: string) {
    onChange(headers.filter((h) => h.id !== id));
  }

  return (
    <div>
      <div className="rounded-xl border border-white/7 overflow-hidden">
        <div className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-2 px-4 py-2 border-b border-white/6 text-[11px] text-white/25 uppercase tracking-wider">
          <span>Key</span>
          <span>Value</span>
          <span>Description</span>
          <span className="w-6" />
          <span className="w-6" />
        </div>

        {headers.map((h) => (
          <div
            key={h.id}
            className={[
              "grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-2 px-4 py-2.5 border-b border-white/5 items-center",
              h.enabled ? "" : "opacity-40",
            ].join(" ")}
          >
            <input
              value={h.key}
              onChange={(e) => updateHeader(h.id, "key", e.target.value)}
              placeholder="Header-Name"
              className="bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/15"
            />
            <input
              value={h.value}
              onChange={(e) => updateHeader(h.id, "value", e.target.value)}
              placeholder="value"
              className="bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/15"
            />
            <input
              value={h.description}
              onChange={(e) =>
                updateHeader(h.id, "description", e.target.value)
              }
              placeholder="Description"
              className="bg-transparent text-[12px] text-white/40 outline-none placeholder-white/15"
            />
            <button
              type="button"
              onClick={() => updateHeader(h.id, "enabled", !h.enabled)}
              className="text-white/25 hover:text-white/50 transition-colors"
            >
              {h.enabled ? (
                <ToggleRightIcon className="size-4 text-emerald-400/60" />
              ) : (
                <ToggleLeftIcon className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => removeHeader(h.id)}
              className="text-white/20 hover:text-rose-400 transition-colors"
            >
              <Trash2Icon className="size-3" />
            </button>
          </div>
        ))}
      </div>

      <div className="relative mt-1" ref={menuRef}>
        <button
          type="button"
          onClick={() => setShowMenu((v) => !v)}
          className="flex items-center gap-2 px-1 py-2 text-[12px] text-white/25 hover:text-white/50 transition-colors"
        >
          <PlusIcon className="size-3" />
          Add header
          <ChevronDownIcon
            className={`size-3 transition-transform ${showMenu ? "rotate-180" : ""}`}
          />
        </button>

        <AnimatePresence>
          {showMenu && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.12 }}
              className="absolute left-0 top-full z-20 mt-1 w-80 rounded-lg border border-white/8 bg-[#141415] shadow-xl overflow-hidden"
            >
              <p className="px-4 py-2 text-[10px] text-white/25 uppercase tracking-wider border-b border-white/6">
                Headers comuns
              </p>
              {COMMON_HEADERS.map((ch) => (
                <button
                  key={ch.key}
                  type="button"
                  onClick={() => addCommonHeader(ch)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-white/4 transition-colors border-b border-white/4"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[12px] text-white/70">
                      {ch.key}
                    </p>
                    <p className="text-[11px] text-white/30 truncate">
                      {ch.value}
                    </p>
                    <p className="text-[11px] text-white/20 mt-0.5">
                      {ch.description}
                    </p>
                  </div>
                </button>
              ))}
              <button
                type="button"
                onClick={addCustomHeader}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-white/4 transition-colors"
              >
                <PlusIcon className="size-3 text-white/30" />
                <span className="text-[12px] text-white/40">
                  Header customizado...
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Params editor ─────────────────────────────────────────────────────────────
function ParamsEditor({
  params,
  onChange,
  addLabel,
}: {
  params: ParamEntry[];
  onChange: (p: ParamEntry[]) => void;
  addLabel: string;
}) {
  function updateParam(
    id: string,
    field: keyof ParamEntry,
    value: string | boolean,
  ) {
    onChange(params.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  }

  function addParam() {
    onChange([
      ...params,
      {
        id: createParamId(),
        key: "",
        value: "",
        description: "",
        required: false,
      },
    ]);
  }

  function removeParam(id: string) {
    onChange(params.filter((p) => p.id !== id));
  }

  if (params.length === 0) {
    return (
      <button
        type="button"
        onClick={addParam}
        className="flex items-center gap-2 text-[12px] text-white/25 hover:text-white/50 transition-colors"
      >
        <PlusIcon className="size-3" />
        {addLabel}
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-white/7 overflow-hidden">
      <div className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-2 px-4 py-2 border-b border-white/6 text-[11px] text-white/25 uppercase tracking-wider">
        <span>Key</span>
        <span>Value</span>
        <span>Description</span>
        <span className="w-16 text-center">Obrigatório</span>
        <span className="w-5" />
      </div>

      {params.map((p) => (
        <div
          key={p.id}
          className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-2 px-4 py-2.5 border-b border-white/5 items-center"
        >
          <input
            value={p.key}
            onChange={(e) => updateParam(p.id, "key", e.target.value)}
            placeholder="key"
            className="bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/15"
          />
          <input
            value={p.value}
            onChange={(e) => updateParam(p.id, "value", e.target.value)}
            placeholder="value"
            className="bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/15"
          />
          <input
            value={p.description}
            onChange={(e) => updateParam(p.id, "description", e.target.value)}
            placeholder="Description"
            className="bg-transparent text-[12px] text-white/40 outline-none placeholder-white/15"
          />
          <button
            type="button"
            onClick={() => updateParam(p.id, "required", !p.required)}
            className={[
              "text-[13px] transition-colors w-16 text-center",
              p.required
                ? "text-rose-400"
                : "text-white/15 hover:text-white/30",
            ].join(" ")}
          >
            ★
          </button>
          <button
            type="button"
            onClick={() => removeParam(p.id)}
            className="text-white/20 hover:text-rose-400 transition-colors w-5"
          >
            <Trash2Icon className="size-3" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addParam}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-[12px] text-white/25 hover:text-white/50 transition-colors"
      >
        <PlusIcon className="size-3" />
        {addLabel}
      </button>
    </div>
  );
}

// ─── Recursive field editor ─────────────────────────────────────────────────────
function FieldEditor({
  fields,
  onChange,
  depth = 0,
}: {
  fields: Field[];
  onChange: (f: Field[]) => void;
  depth?: number;
}) {
  function updateField(id: string, updates: Partial<Field>) {
    onChange(
      fields.map((f) => {
        if (f.id !== id) return f;
        const updated = { ...f, ...updates };
        if (
          (updates.type === "object" || updates.type === "array") &&
          !updated.children
        ) {
          updated.children = [];
        }
        if (
          updates.type &&
          updates.type !== "object" &&
          updates.type !== "array"
        ) {
          updated.children = undefined;
        }
        return updated;
      }),
    );
  }

  function removeField(id: string) {
    onChange(fields.filter((f) => f.id !== id));
  }

  function addField() {
    onChange([...fields, createEmptyField()]);
  }

  function updateChildren(parentId: string, newChildren: Field[]) {
    onChange(
      fields.map((f) =>
        f.id === parentId ? { ...f, children: newChildren } : f,
      ),
    );
  }

  return (
    <div>
      {fields.map((field) => (
        <FieldItem
          key={field.id}
          field={field}
          depth={depth}
          onUpdate={(updates) => updateField(field.id, updates)}
          onRemove={() => removeField(field.id)}
          onChildrenChange={(children) => updateChildren(field.id, children)}
        />
      ))}
      <button
        type="button"
        onClick={addField}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-[12px] text-white/25 hover:text-white/50 transition-colors"
        style={{ paddingLeft: `${depth * 24 + 16}px` }}
      >
        <PlusIcon className="size-3" />
        Add field
      </button>
    </div>
  );
}

function FieldItem({
  field,
  depth,
  onUpdate,
  onRemove,
  onChildrenChange,
}: {
  field: Field;
  depth: number;
  onUpdate: (updates: Partial<Field>) => void;
  onRemove: () => void;
  onChildrenChange: (children: Field[]) => void;
}) {
  const [open, setOpen] = useState(true);
  const hasChildren =
    (field.type === "object" || field.type === "array") &&
    field.children !== undefined;

  return (
    <div className="border-t border-white/5">
      <div
        className="flex items-center gap-2 py-2.5 pr-3"
        style={{ paddingLeft: `${depth * 24 + 16}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="shrink-0"
          >
            <ChevronDownIcon
              className={`size-3 text-white/30 transition-transform ${open ? "" : "-rotate-90"}`}
            />
          </button>
        ) : (
          <span className="w-3 shrink-0" />
        )}

        <input
          value={field.key}
          onChange={(e) => onUpdate({ key: e.target.value })}
          placeholder="key"
          className="w-24 shrink-0 bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/15"
        />

        <select
          value={field.type}
          onChange={(e) => onUpdate({ type: e.target.value as FieldType })}
          className="bg-transparent border-none outline-none text-[11px] text-white/30 cursor-pointer shrink-0"
        >
          {FIELD_TYPES.map((t) => (
            <option key={t} value={t} className="bg-[#0f0f10]">
              {t}
            </option>
          ))}
        </select>

        {!hasChildren && (
          <input
            value={field.value}
            onChange={(e) => onUpdate({ value: e.target.value })}
            placeholder="value"
            className="flex-1 min-w-0 bg-transparent font-mono text-[12px] text-white/40 outline-none placeholder-white/10"
          />
        )}
        {hasChildren && <span className="flex-1" />}

        <input
          value={field.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder="description"
          className="w-36 shrink-0 bg-transparent text-[11px] text-white/30 outline-none placeholder-white/10"
        />

        <button
          type="button"
          onClick={() => onUpdate({ required: !field.required })}
          className={[
            "text-[12px] transition-colors shrink-0",
            field.required
              ? "text-rose-400"
              : "text-white/15 hover:text-white/30",
          ].join(" ")}
        >
          ★
        </button>

        <button
          type="button"
          onClick={onRemove}
          className="text-white/20 hover:text-rose-400 transition-colors shrink-0"
        >
          <Trash2Icon className="size-3" />
        </button>
      </div>

      {hasChildren && open && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <FieldEditor
              fields={field.children ?? []}
              onChange={onChildrenChange}
              depth={depth + 1}
            />
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

// ─── Body section ──────────────────────────────────────────────────────────────
function BodySection({
  fields,
  raw,
  description,
  onFieldsChange,
  onRawChange,
  onDescriptionChange,
  tabId,
}: {
  fields: Field[];
  raw: string;
  description: string;
  onFieldsChange: (f: Field[]) => void;
  onRawChange: (s: string) => void;
  onDescriptionChange: (s: string) => void;
  tabId: string;
}) {
  const [tab, setTab] = useState<Tab>("form");
  const [jsonError, setJsonError] = useState(false);
  const lastSource = useRef<"code" | "form">("form");

  function handleTabChange(newTab: Tab) {
    if (newTab === "form" && lastSource.current === "code") {
      const parsed = jsonToFields(raw);
      if (parsed.length > 0 || raw.trim() === "{}" || raw.trim() === "[]") {
        onFieldsChange(mergeFieldsMeta(parsed, fields));
        setJsonError(false);
      } else if (raw.trim() !== "") {
        setJsonError(true);
      }
    } else if (newTab === "code" && lastSource.current === "form") {
      onRawChange(fieldsToJson(fields));
      setJsonError(false);
    }
    setTab(newTab);
  }

  return (
    <div>
      <p className="mb-3">
        <Editable
          value={description}
          onChange={onDescriptionChange}
          placeholder="Add a description..."
          className="text-[13px] text-white/30"
        />
      </p>

      <div className="rounded-xl border border-white/7 overflow-hidden">
        <ViewTabs id={tabId} active={tab} onChange={handleTabChange} />
        <div className="p-4">
          {tab === "code" ? (
            <textarea
              value={raw}
              onChange={(e) => {
                lastSource.current = "code";
                onRawChange(e.target.value);
              }}
              rows={8}
              className="w-full bg-transparent font-mono text-[12px] text-white/60 outline-none resize-none leading-relaxed placeholder-white/15"
              placeholder={"{\n  \n}"}
            />
          ) : (
            <div>
              {jsonError && (
                <p className="mb-2 text-[11px] text-rose-400/70">
                  JSON invalido — mostrando ultima versao valida
                </p>
              )}
              <FieldEditor
                fields={fields}
                onChange={(f) => {
                  lastSource.current = "form";
                  onFieldsChange(f);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Response section ──────────────────────────────────────────────────────────
function ResponseSection({
  responses,
  onChange,
}: {
  responses: ResponseDefinition[];
  onChange: (r: ResponseDefinition[]) => void;
}) {
  const [activeId, setActiveId] = useState(responses[0]?.id ?? "");
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);
  const active = responses.find((r) => r.id === activeId) ?? responses[0];

  useEffect(() => {
    if (!showAddMenu) return;
    function handleClick(e: MouseEvent) {
      if (
        addMenuRef.current &&
        !addMenuRef.current.contains(e.target as Node)
      ) {
        setShowAddMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showAddMenu]);

  function updateResponse(
    id: string,
    updater: (r: ResponseDefinition) => ResponseDefinition,
  ) {
    onChange(responses.map((r) => (r.id === id ? updater(r) : r)));
  }

  function addResponseWithCode(code: number) {
    const id = createResponseId();
    onChange([
      ...responses,
      {
        id,
        statusCode: code,
        description: "",
        body: [],
        bodyRaw:
          code >= 400
            ? `{\n  "error": "${getStatusText(code) || "Error"}"\n}`
            : '{\n  "ok": true\n}',
      },
    ]);
    setActiveId(id);
    setShowAddMenu(false);
  }

  function removeResponse(id: string) {
    const next = responses.filter((r) => r.id !== id);
    onChange(next);
    if (activeId === id) setActiveId(next[0]?.id ?? "");
  }

  function handleDragStart(e: React.DragEvent, idx: number) {
    setDragIdx(idx);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(e: React.DragEvent, idx: number) {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    const reordered = [...responses];
    const [moved] = reordered.splice(dragIdx, 1);
    reordered.splice(idx, 0, moved);
    onChange(reordered);
    setDragIdx(idx);
  }

  function handleDragEnd() {
    setDragIdx(null);
  }

  return (
    <div>
      <div className="flex items-center border-b border-white/6">
        {responses.map((r, idx) => (
          <button
            key={r.id}
            type="button"
            draggable
            onDragStart={(e) => handleDragStart(e, idx)}
            onDragOver={(e) => handleDragOver(e, idx)}
            onDragEnd={handleDragEnd}
            onClick={() => setActiveId(r.id)}
            className={[
              "relative flex items-center gap-1.5 px-4 py-2.5 font-mono text-[12px] transition-all cursor-grab active:cursor-grabbing select-none",
              r.id === activeId
                ? statusColor(r.statusCode)
                : "text-white/25 hover:text-white/50",
              dragIdx === idx ? "opacity-40" : "",
            ].join(" ")}
          >
            {r.statusCode}
            {getStatusText(r.statusCode) && (
              <span className="font-sans text-[11px] text-white/30">
                {getStatusText(r.statusCode)}
              </span>
            )}
            {r.id === activeId && (
              <motion.div
                layoutId="res-status"
                className={`absolute bottom-0 left-0 right-0 h-[1.5px] ${statusBg(r.statusCode)}`}
              />
            )}
          </button>
        ))}

        <div className="relative ml-auto" ref={addMenuRef}>
          <button
            type="button"
            onClick={() => setShowAddMenu((v) => !v)}
            className="px-3 py-2.5 text-white/20 hover:text-white/50 transition-colors"
          >
            <PlusIcon className="size-3.5" />
          </button>

          <AnimatePresence>
            {showAddMenu && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.12 }}
                className="absolute right-0 top-full mt-1 z-20 w-52 max-h-64 overflow-y-auto rounded-lg border border-white/8 bg-[#141415] shadow-xl"
              >
                {Object.entries(HTTP_STATUS_TEXT).map(([code, text]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => addResponseWithCode(Number(code))}
                    className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-white/4 transition-colors"
                  >
                    <span
                      className={`font-mono text-[12px] ${statusColor(Number(code))}`}
                    >
                      {code}
                    </span>
                    <span className="text-[11px] text-white/35">{text}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {responses.length > 1 && active && (
          <button
            type="button"
            onClick={() => removeResponse(active.id)}
            className="px-3 text-white/20 hover:text-rose-400 transition-colors"
          >
            <Trash2Icon className="size-3.5" />
          </button>
        )}
      </div>

      {active && (
        <div className="rounded-xl border border-white/7 overflow-hidden mt-0 rounded-tl-none rounded-tr-none border-t-0">
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/6">
            <span className="text-[11px] text-white/25 uppercase tracking-wider shrink-0">
              Status
            </span>
            <select
              value={active.statusCode}
              onChange={(e) =>
                updateResponse(active.id, (r) => ({
                  ...r,
                  statusCode: Number(e.target.value),
                }))
              }
              className={`bg-transparent font-mono text-[12px] outline-none cursor-pointer ${statusColor(active.statusCode)}`}
            >
              {Object.entries(HTTP_STATUS_TEXT).map(([code, text]) => (
                <option
                  key={code}
                  value={code}
                  className="bg-[#0f0f10] text-white"
                >
                  {code} {text}
                </option>
              ))}
            </select>
          </div>

          <BodySection
            fields={active.body}
            raw={active.bodyRaw}
            description={active.description}
            onFieldsChange={(f) =>
              updateResponse(active.id, (r) => ({ ...r, body: f }))
            }
            onRawChange={(s) =>
              updateResponse(active.id, (r) => ({ ...r, bodyRaw: s }))
            }
            onDescriptionChange={(s) =>
              updateResponse(active.id, (r) => ({ ...r, description: s }))
            }
            tabId={`res-${active.id}`}
          />
        </div>
      )}
    </div>
  );
}

// ─── Route sidebar item ────────────────────────────────────────────────────────
function RouteItem({
  route,
  active,
  onClick,
}: {
  route: ProjectRoute;
  active: boolean;
  onClick: () => void;
}) {
  const { text } = METHOD_COLOR[route.method];
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-150",
        active ? "bg-white/6" : "hover:bg-white/3",
      ].join(" ")}
    >
      <span
        className={`shrink-0 font-mono text-[11px] font-semibold w-10 ${text}`}
      >
        {route.method}
      </span>
      <span className="truncate text-[13px] text-white/60">{route.name}</span>
    </button>
  );
}

// ─── Sections sidebar tab ─────────────────────────────────────────────────────
function SectionsSidebar({
  sections,
  routes,
  selectedId,
  onRouteSelect,
  onSectionAdd,
  onSectionRename,
  onSectionDelete,
}: {
  sections: RouteSection[];
  routes: ProjectRoute[];
  selectedId: string;
  onRouteSelect: (id: string) => void;
  onSectionAdd: (name: string) => void;
  onSectionRename: (id: string, name: string) => void;
  onSectionDelete: (id: string) => void;
}) {
  const [addingSection, setAddingSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const newInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (addingSection) {
      newInputRef.current?.focus();
    }
  }, [addingSection]);

  function handleAddSection() {
    const name = newSectionName.trim();
    if (name) {
      onSectionAdd(name);
    }
    setNewSectionName("");
    setAddingSection(false);
  }

  function toggleCollapse(id: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const unassigned = routes.filter((r) => !r.sectionId);

  return (
    <div className="flex-1 overflow-y-auto py-2 px-2">
      {sections.map((sec) => {
        const secRoutes = routes.filter((r) => r.sectionId === sec.id);
        const isCollapsed = collapsed.has(sec.id);
        return (
          <div key={sec.id} className="mb-1">
            <div className="flex items-center gap-1 px-1 py-1 group">
              <button
                type="button"
                onClick={() => toggleCollapse(sec.id)}
                className="text-white/20 hover:text-white/50 transition-colors"
              >
                <ChevronDownIcon
                  className={`size-3 transition-transform ${isCollapsed ? "-rotate-90" : ""}`}
                />
              </button>
              <input
                value={sec.name}
                onChange={(e) => onSectionRename(sec.id, e.target.value)}
                className="flex-1 min-w-0 bg-transparent text-[11px] font-medium text-white/40 uppercase tracking-[0.1em] outline-none"
              />
              <button
                type="button"
                onClick={() => onSectionDelete(sec.id)}
                className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-rose-400 transition-all"
              >
                <Trash2Icon className="size-2.5" />
              </button>
            </div>
            {!isCollapsed && (
              <div className="space-y-0.5 pl-2">
                {secRoutes.map((route) => (
                  <RouteItem
                    key={route.id}
                    route={route}
                    active={route.id === selectedId}
                    onClick={() => onRouteSelect(route.id)}
                  />
                ))}
                {secRoutes.length === 0 && (
                  <p className="px-3 py-1.5 text-[11px] text-white/15">
                    Sem endpoints
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}

      {unassigned.length > 0 && (
        <div className="mb-1">
          <p className="px-2 py-1 text-[11px] font-medium text-white/20 uppercase tracking-[0.1em]">
            Sem seção
          </p>
          <div className="space-y-0.5 pl-2">
            {unassigned.map((route) => (
              <RouteItem
                key={route.id}
                route={route}
                active={route.id === selectedId}
                onClick={() => onRouteSelect(route.id)}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 border-t border-white/5 pt-2">
        {addingSection ? (
          <div className="px-3 flex items-center gap-2">
            <input
              ref={newInputRef}
              value={newSectionName}
              onChange={(e) => setNewSectionName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddSection();
                if (e.key === "Escape") {
                  setAddingSection(false);
                  setNewSectionName("");
                }
              }}
              onBlur={handleAddSection}
              placeholder="Nome da seção..."
              className="flex-1 min-w-0 bg-transparent text-[12px] text-white/60 outline-none placeholder-white/20"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAddingSection(true)}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-[12px] text-white/25 hover:text-white/50 transition-colors"
          >
            <PlusIcon className="size-3" />
            Nova seção
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main ──────────────────────────────────────────────────────────────────────
function SidebarRouteItem({
  route,
  active,
  onClick,
  onDelete,
}: {
  route: ProjectRoute;
  active: boolean;
  onClick: () => void;
  onDelete: () => void;
}) {
  const { text } = METHOD_COLOR[route.method];

  return (
    <div
      className={[
        "group flex items-center gap-2 rounded-lg px-3 py-2 transition-colors duration-150",
        active ? "bg-white/6" : "hover:bg-white/3",
      ].join(" ")}
    >
      <button
        type="button"
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <span
          className={`w-10 shrink-0 font-mono text-[11px] font-semibold ${text}`}
        >
          {route.method}
        </span>
        <span className="truncate text-[13px] text-white/60">{route.name}</span>
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="opacity-0 text-white/20 transition-all group-hover:opacity-100 hover:text-rose-400"
      >
        <Trash2Icon className="size-3" />
      </button>
    </div>
  );
}

function DocPagesTabs({
  pages,
  activePageId,
  onSelect,
  onAdd,
  onRename,
  onDelete,
}: {
  pages: DocPage[];
  activePageId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingPageId) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingPageId]);

  return (
    <div className="border-b border-white/6 px-2 py-2">
      <div className="flex flex-wrap items-center gap-2">
        {pages.map((page) => {
          const isActive = page.id === activePageId;
          const isEditing = page.id === editingPageId;

          return (
            <div
              key={page.id}
              className={[
                "group flex max-w-full items-center gap-1 rounded-full border px-3 py-1.5 transition-colors",
                isActive
                  ? "border-white/14 bg-white/8 text-white"
                  : "border-white/8 text-white/35 hover:text-white/65",
              ].join(" ")}
            >
              {isEditing ? (
                <input
                  ref={inputRef}
                  value={page.name}
                  onChange={(e) => onRename(page.id, e.target.value)}
                  onBlur={() => setEditingPageId(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Escape") {
                      setEditingPageId(null);
                    }
                  }}
                  className="min-w-0 bg-transparent text-[12px] outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => onSelect(page.id)}
                  onDoubleClick={() => setEditingPageId(page.id)}
                  className="truncate text-[12px]"
                >
                  {page.name}
                </button>
              )}
              {pages.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDelete(page.id)}
                  className="opacity-0 text-white/20 transition-all group-hover:opacity-100 hover:text-rose-400"
                >
                  <XIcon className="size-3" />
                </button>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={onAdd}
          className="rounded-full border border-dashed border-white/10 p-2 text-white/30 transition-colors hover:text-white/60"
        >
          <PlusIcon className="size-3" />
        </button>
      </div>
    </div>
  );
}

function DocPagesSidebar({
  sections,
  routes,
  selectedId,
  onRouteSelect,
  onRouteDelete,
  onRouteCreate,
  onSectionAdd,
  onSectionRename,
  onSectionDelete,
}: {
  sections: RouteSection[];
  routes: ProjectRoute[];
  selectedId: string;
  onRouteSelect: (id: string) => void;
  onRouteDelete: (id: string) => void;
  onRouteCreate: (sectionId?: string) => void;
  onSectionAdd: (name: string) => void;
  onSectionRename: (id: string, name: string) => void;
  onSectionDelete: (id: string) => void;
}) {
  const [addingSection, setAddingSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const newInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (addingSection) {
      newInputRef.current?.focus();
    }
  }, [addingSection]);

  function handleAddSection() {
    const name = newSectionName.trim();
    if (name) {
      onSectionAdd(name);
    }
    setNewSectionName("");
    setAddingSection(false);
  }

  function toggleCollapse(id: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const unassigned = routes.filter((route) => !route.sectionId);

  return (
    <div className="flex-1 overflow-y-auto px-2 py-2">
      {sections.map((section) => {
        const sectionRoutes = routes.filter(
          (route) => route.sectionId === section.id,
        );
        const isCollapsed = collapsed.has(section.id);

        return (
          <div key={section.id} className="mb-1">
            <div className="group flex items-center gap-1 px-1 py-1">
              <button
                type="button"
                onClick={() => toggleCollapse(section.id)}
                className="text-white/20 transition-colors hover:text-white/50"
              >
                <ChevronDownIcon
                  className={`size-3 transition-transform ${isCollapsed ? "-rotate-90" : ""}`}
                />
              </button>
              <input
                value={section.name}
                onChange={(e) => onSectionRename(section.id, e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-[11px] font-medium uppercase tracking-[0.1em] text-white/40 outline-none"
              />
              <button
                type="button"
                onClick={() => onSectionDelete(section.id)}
                className="opacity-0 text-white/20 transition-all group-hover:opacity-100 hover:text-rose-400"
              >
                <Trash2Icon className="size-2.5" />
              </button>
            </div>
            {!isCollapsed && (
              <div className="space-y-0.5 pl-2">
                {sectionRoutes.map((route) => (
                  <SidebarRouteItem
                    key={route.id}
                    route={route}
                    active={route.id === selectedId}
                    onClick={() => onRouteSelect(route.id)}
                    onDelete={() => onRouteDelete(route.id)}
                  />
                ))}
                {sectionRoutes.length === 0 && (
                  <button
                    type="button"
                    onClick={() => onRouteCreate(section.id)}
                    className="px-3 py-1.5 text-[11px] text-white/20 transition-colors hover:text-white/55"
                  >
                    Nova PÃ¡gina
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}

      {unassigned.length > 0 && (
        <div className="mb-1">
          <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-white/20">
            Sem seÃ§Ã£o
          </p>
          <div className="space-y-0.5 pl-2">
            {unassigned.map((route) => (
              <SidebarRouteItem
                key={route.id}
                route={route}
                active={route.id === selectedId}
                onClick={() => onRouteSelect(route.id)}
                onDelete={() => onRouteDelete(route.id)}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 border-t border-white/5 pt-2">
        {addingSection ? (
          <div className="flex items-center gap-2 px-3">
            <input
              ref={newInputRef}
              value={newSectionName}
              onChange={(e) => setNewSectionName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddSection();
                if (e.key === "Escape") {
                  setAddingSection(false);
                  setNewSectionName("");
                }
              }}
              onBlur={handleAddSection}
              placeholder="Nome da seÃ§Ã£o..."
              className="min-w-0 flex-1 bg-transparent text-[12px] text-white/60 outline-none placeholder-white/20"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAddingSection(true)}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-[12px] text-white/25 transition-colors hover:text-white/50"
          >
            <PlusIcon className="size-3" />
            Nova seÃ§Ã£o
          </button>
        )}
      </div>
    </div>
  );
}

export function ProjectApiStudio({
  organization,
  project,
}: {
  organization: Organization;
  project: Project;
}) {
  // Version state
  const [versions, setVersions] = useState<ProjectVersion[]>(project.versions);
  const [activeVersionId, setActiveVersionId] = useState(
    project.versions[0]?.id ?? "",
  );
  const [activePageId, setActivePageId] = useState(
    project.versions[0]?.pages[0]?.id ?? "",
  );
  const [showVersionMenu, setShowVersionMenu] = useState(false);
  const [addingVersion, setAddingVersion] = useState(false);
  const [newVersionName, setNewVersionName] = useState("");
  const versionMenuRef = useRef<HTMLDivElement>(null);
  const versionInputRef = useRef<HTMLInputElement>(null);

  // Derived: active version
  const activeVersion =
    versions.find((v) => v.id === activeVersionId) ?? versions[0];
  const activePage =
    activeVersion?.pages.find((page) => page.id === activePageId) ??
    activeVersion?.pages[0];
  const routes = activePage?.routes ?? [];
  const sections = activePage?.sections ?? [];

  // Selection state
  const [selectedId, setSelectedId] = useState(
    project.versions[0]?.pages[0]?.routes[0]?.id ?? "",
  );
  const [saved, setSaved] = useState(false);
  const [view, setView] = useState<StudioView>("route");
  const [query, setQuery] = useState("");
  const [codeLang, setCodeLang] = useState<CodeLang>("curl");
  const [previewResponseId, setPreviewResponseId] = useState(
    project.versions[0]?.pages[0]?.routes[0]?.responses[0]?.id ?? "",
  );

  // Panels
  const [panelView, setPanelView] = useState<PanelView>(null);

  // Delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Resize right panel
  const [rightWidth, setRightWidth] = useState(340);

  // Settings state
  const [projName, setProjName] = useState(project.name);
  const [projBaseUrl, setProjBaseUrl] = useState(project.baseUrl);
  const [projEnvironment, setProjEnvironment] = useState<string>(
    project.environment,
  );
  const [projDescription, setProjDescription] = useState(project.description);

  // Reset selected page when switching versions
  useEffect(() => {
    const ver = versions.find((v) => v.id === activeVersionId);
    if (ver) {
      setActivePageId(ver.pages[0]?.id ?? "");
    }
  }, [activeVersionId]);

  useEffect(() => {
    if (!activePage) {
      setSelectedId("");
      setPreviewResponseId("");
      return;
    }

    setSelectedId((current) =>
      activePage.routes.some((route) => route.id === current)
        ? current
        : (activePage.routes[0]?.id ?? ""),
    );
  }, [activePage]);

  // Reset preview response when switching routes
  useEffect(() => {
    const route = routes.find((r) => r.id === selectedId);
    setPreviewResponseId((current) =>
      route?.responses.some((response) => response.id === current)
        ? current
        : (route?.responses[0]?.id ?? ""),
    );
  }, [routes, selectedId]);

  // Version menu close on outside click
  useEffect(() => {
    if (!showVersionMenu) return;
    function handleClick(e: MouseEvent) {
      if (
        versionMenuRef.current &&
        !versionMenuRef.current.contains(e.target as Node)
      ) {
        setShowVersionMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showVersionMenu]);

  useEffect(() => {
    if (addingVersion) versionInputRef.current?.focus();
  }, [addingVersion]);

  const selected = routes.find((r) => r.id === selectedId) ?? routes[0] ?? null;
  const filteredRoutes = routes.filter(
    (r) =>
      r.name.toLowerCase().includes(query.toLowerCase()) ||
      r.path.toLowerCase().includes(query.toLowerCase()),
  );

  // ── Version helpers ─────────────────────────────────────────────────────────
  function updateVersion(updater: (v: ProjectVersion) => ProjectVersion) {
    setVersions((vs) =>
      vs.map((v) => (v.id === activeVersionId ? updater(v) : v)),
    );
  }

  function updatePage(updater: (page: DocPage) => DocPage) {
    if (!activePage) return;
    updateVersion((version) => ({
      ...version,
      pages: version.pages.map((page) =>
        page.id === activePage.id ? updater(page) : page,
      ),
    }));
  }

  function addVersion() {
    const name = newVersionName.trim();
    if (!name) return;
    const id = createVersionId();
    const newVersion: ProjectVersion = {
      id,
      name,
      pages: [createDefaultPage()],
    };
    setVersions((vs) => [...vs, newVersion]);
    setActiveVersionId(id);
    setActivePageId(newVersion.pages[0]?.id ?? "");
    setNewVersionName("");
    setAddingVersion(false);
    setShowVersionMenu(false);
  }

  function addPage() {
    const newPage = createDefaultPage(
      `Page ${activeVersion?.pages.length ? activeVersion.pages.length + 1 : 1}`,
    );
    updateVersion((version) => ({
      ...version,
      pages: [...version.pages, newPage],
    }));
    setActivePageId(newPage.id);
    setView("route");
  }

  function renamePage(id: string, name: string) {
    updateVersion((version) => ({
      ...version,
      pages: version.pages.map((page) =>
        page.id === id ? { ...page, name } : page,
      ),
    }));
  }

  function deletePage(id: string) {
    if (!activeVersion || activeVersion.pages.length <= 1) return;

    const remainingPages = activeVersion.pages.filter((page) => page.id !== id);
    updateVersion((version) => ({
      ...version,
      pages: version.pages.filter((page) => page.id !== id),
    }));

    if (activePageId === id) {
      setActivePageId(remainingPages[0]?.id ?? "");
    }
  }

  // ── Route helpers ───────────────────────────────────────────────────────────
  function updateRoute(updater: (r: ProjectRoute) => ProjectRoute) {
    if (!selected) return;
    updatePage((page) => ({
      ...page,
      routes: page.routes.map((route) =>
        route.id === selected.id ? updater(route) : route,
      ),
    }));
  }

  function addRoute(sectionId?: string) {
    const route = createDefaultRoute(sectionId);
    updatePage((page) => ({
      ...page,
      routes: [...page.routes, route],
    }));
    setSelectedId(route.id);
    setView("route");
  }

  function deleteRoute(id: string) {
    updatePage((page) => ({
      ...page,
      routes: page.routes.filter((route) => route.id !== id),
    }));
    const remaining = routes.filter((r) => r.id !== id);
    if (selectedId === id) {
      setSelectedId(remaining[0]?.id ?? "");
    }
    setDeleteConfirmId(null);
  }

  // ── Section helpers ─────────────────────────────────────────────────────────
  function addSection(name: string) {
    const id = createSectionId();
    updatePage((page) => ({
      ...page,
      sections: [...page.sections, { id, name }],
    }));
  }

  function renameSection(id: string, name: string) {
    updatePage((page) => ({
      ...page,
      sections: page.sections.map((section) =>
        section.id === id ? { ...section, name } : section,
      ),
    }));
  }

  function deleteSection(id: string) {
    updatePage((page) => ({
      ...page,
      sections: page.sections.filter((section) => section.id !== id),
      routes: page.routes.map((route) =>
        route.sectionId === id ? { ...route, sectionId: undefined } : route,
      ),
    }));
  }

  // ── Resize handle ───────────────────────────────────────────────────────────
  function handleResizeStart(e: React.MouseEvent) {
    const startX = e.clientX;
    const startWidth = rightWidth;

    const onMove = (e: MouseEvent) => {
      const delta = startX - e.clientX;
      setRightWidth(Math.max(240, Math.min(620, startWidth + delta)));
    };

    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  useEffect(() => {
    gsap.fromTo(
      "[data-entry]",
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: "power3.out" },
    );
  }, []);

  const requestUrl = selected
    ? buildRequestUrl(projBaseUrl, selected.path, selected.queryParams)
    : "";

  const codeExample = selected
    ? generateCode(
        codeLang,
        selected.method,
        requestUrl,
        selected.headers,
        selected.requestBodyRaw,
      )
    : "";

  const previewResponse =
    selected?.responses.find((r) => r.id === previewResponseId) ??
    selected?.responses[0];

  return (
    <div className="flex h-screen flex-col bg-[#0f0f10] text-white antialiased overflow-hidden">
      {/* ── Overlay panels ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {panelView === "history" && (
          <HistoryPanel key="history" onClose={() => setPanelView(null)} />
        )}
      </AnimatePresence>

      {/* ── Delete confirmation ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {deleteConfirmId && (
          <ConfirmModal
            key="delete-confirm"
            title="Apagar endpoint?"
            description={`"${routes.find((r) => r.id === deleteConfirmId)?.name}" sera removido permanentemente desta versao.`}
            confirmLabel="Apagar"
            dangerConfirm
            onConfirm={() => deleteRoute(deleteConfirmId)}
            onCancel={() => setDeleteConfirmId(null)}
          />
        )}
      </AnimatePresence>

      {/* ── Top bar ──────────────────────────────────────────────────────────── */}
      <header
        data-entry
        className="flex shrink-0 items-center justify-between border-b border-white/6 px-5 py-3 opacity-0"
      >
        <div className="flex items-center gap-3">
          <Link
            href={`/organizations/${organization.id}`}
            className="flex items-center gap-1.5 text-white/30 hover:text-white/60 transition-colors"
          >
            <ArrowLeftIcon className="size-3.5" />
          </Link>
          <span className="text-[14px] font-medium text-white">{projName}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPanelView("history")}
            className={[
              "px-3 py-1.5 text-[12px] transition-colors",
              panelView === "history"
                ? "text-white/80"
                : "text-white/35 hover:text-white/70",
            ].join(" ")}
          >
            History
          </button>
          <button
            type="button"
            onClick={() => setView("settings")}
            className={[
              "px-3 py-1.5 text-[12px] transition-colors",
              view === "settings"
                ? "text-white/80"
                : "text-white/35 hover:text-white/70",
            ].join(" ")}
          >
            Settings
          </button>
          <Link
            href={`/organizations/${organization.id}/projects/${project.id}/preview`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 text-[12px] text-white/35 hover:text-white/70 transition-colors"
          >
            Preview
          </Link>
          <button
            type="button"
            onClick={save}
            className="ml-1 flex items-center gap-1.5 rounded-lg bg-white px-4 py-1.5 text-[12px] font-medium text-black transition-opacity hover:opacity-90"
          >
            Publish
            <AnimatePresence>
              {saved && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-emerald-600"
                >
                  ✓
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Left sidebar ─────────────────────────────────────────────────── */}
        <aside
          data-entry
          className="flex w-56 shrink-0 flex-col border-r border-white/6 opacity-0"
        >
          <DocPagesTabs
            pages={activeVersion?.pages ?? []}
            activePageId={activePage?.id ?? ""}
            onSelect={(id) => {
              setActivePageId(id);
              setView("route");
            }}
            onAdd={addPage}
            onRename={renamePage}
            onDelete={deletePage}
          />

          {/* Version switcher */}
          <div
            className="relative px-3 py-2 border-b border-white/5"
            ref={versionMenuRef}
          >
            <button
              type="button"
              onClick={() => setShowVersionMenu((v) => !v)}
              className="flex w-full items-center justify-between text-[11px] text-white/40 hover:text-white/70 transition-colors"
            >
              <span className="font-mono font-medium">
                {activeVersion?.name ?? "v1"}
              </span>
              <ChevronDownIcon
                className={`size-3 transition-transform ${showVersionMenu ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence>
              {showVersionMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.12 }}
                  className="absolute left-0 right-0 top-full z-20 mx-3 mt-1 rounded-lg border border-white/8 bg-[#141415] shadow-xl overflow-hidden"
                >
                  {versions.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setActiveVersionId(v.id);
                        setShowVersionMenu(false);
                      }}
                      className={[
                        "flex w-full items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-white/4",
                        v.id === activeVersionId
                          ? "text-white"
                          : "text-white/50",
                      ].join(" ")}
                    >
                      <span className="font-mono text-[12px]">{v.name}</span>
                      <span className="text-[11px] text-white/25 ml-auto">
                        {countVersionRoutes(v)} endpoint
                        {countVersionRoutes(v) !== 1 ? "s" : ""}
                      </span>
                    </button>
                  ))}

                  <div className="border-t border-white/6">
                    {addingVersion ? (
                      <div className="flex items-center gap-2 px-3 py-2.5">
                        <input
                          ref={versionInputRef}
                          value={newVersionName}
                          onChange={(e) => setNewVersionName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") addVersion();
                            if (e.key === "Escape") {
                              setAddingVersion(false);
                              setNewVersionName("");
                            }
                          }}
                          onBlur={addVersion}
                          placeholder="ex: v2, beta..."
                          className="flex-1 bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/20"
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAddingVersion(true)}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[12px] text-white/30 hover:text-white/60 transition-colors hover:bg-white/4"
                      >
                        <PlusIcon className="size-3" />
                        Nova versao
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Search */}
          <div className="relative px-3 py-2.5 border-b border-white/5">
            <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 size-3 text-white/20" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent pl-6 text-[12px] text-white placeholder-white/20 outline-none"
            />
          </div>

          <DocPagesSidebar
            sections={sections}
            routes={filteredRoutes}
            selectedId={selected?.id ?? ""}
            onRouteSelect={(id) => {
              setSelectedId(id);
              setView("route");
            }}
            onRouteDelete={(id) => setDeleteConfirmId(id)}
            onRouteCreate={addRoute}
            onSectionAdd={addSection}
            onSectionRename={renameSection}
            onSectionDelete={deleteSection}
          />
        </aside>

        {/* ── Center editor ────────────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {view === "settings" ? (
              <motion.div
                key="settings-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <ProjectSettingsView
                  name={projName}
                  baseUrl={projBaseUrl}
                  environment={projEnvironment}
                  description={projDescription}
                  onNameChange={setProjName}
                  onBaseUrlChange={setProjBaseUrl}
                  onEnvironmentChange={setProjEnvironment}
                  onDescriptionChange={setProjDescription}
                />
              </motion.div>
            ) : selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="px-10 py-8 max-w-2xl"
              >
                <div className="mb-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <RouteNotionEditor
                        routeId={selected.id}
                        data={{
                          method: selected.method,
                          name: selected.name,
                          path: selected.path,
                          summary: selected.summary,
                          sectionId: selected.sectionId,
                          headers: selected.headers,
                          queryParams: selected.queryParams,
                          pathParams: selected.pathParams,
                          requestBody: selected.requestBody,
                          requestBodyRaw: selected.requestBodyRaw,
                          requestBodyDescription:
                            selected.requestBodyDescription,
                          responses: selected.responses,
                        }}
                        sections={sections}
                        onChange={(patch: Partial<RouteEditorData>) =>
                          updateRoute((route) => ({
                            ...route,
                            ...patch,
                          }))
                        }
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(selected.id)}
                      title="Apagar endpoint"
                      className="mt-1 shrink-0 text-white/15 hover:text-rose-400 transition-colors"
                    >
                      <Trash2Icon className="size-4" />
                    </button>
                  </div>

                  {/* Section assignment */}
                  {false && sections.length > 0 && (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-[11px] text-white/25">Seção</span>
                      <select
                        value={selected.sectionId ?? ""}
                        onChange={(e) =>
                          updateRoute((r) => ({
                            ...r,
                            sectionId: e.target.value || undefined,
                          }))
                        }
                        className="bg-transparent text-[11px] text-white/40 outline-none cursor-pointer hover:text-white/60 transition-colors"
                      >
                        <option value="" className="bg-[#0f0f10]">
                          Sem seção
                        </option>
                        {sections.map((s) => (
                          <option
                            key={s.id}
                            value={s.id}
                            className="bg-[#0f0f10]"
                          >
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* ── Headers ─────────────────────────────────────────── */}
                {false && <SectionBlock title="Headers">
                  <HeadersEditor
                    headers={selected.headers}
                    onChange={(h) => updateRoute((r) => ({ ...r, headers: h }))}
                  />
                </SectionBlock>}

                {/* ── Path Parameters ─────────────────────────────────── */}
                {false && selected.pathParams.length > 0 && (
                  <SectionBlock title="Path Parameters">
                    <ParamsEditor
                      params={selected.pathParams}
                      onChange={(p) =>
                        updateRoute((r) => ({ ...r, pathParams: p }))
                      }
                      addLabel="Add path parameter"
                    />
                  </SectionBlock>
                )}

                {/* ── Query Parameters ────────────────────────────────── */}
                {false && <SectionBlock title="Query Parameters">
                  <ParamsEditor
                    params={selected.queryParams}
                    onChange={(p) =>
                      updateRoute((r) => ({ ...r, queryParams: p }))
                    }
                    addLabel="Add query parameter"
                  />
                </SectionBlock>}

                {/* ── Request Body ────────────────────────────────────── */}
                {false && <SectionBlock title="Request Body">
                  <BodySection
                    fields={selected.requestBody}
                    raw={selected.requestBodyRaw}
                    description={selected.requestBodyDescription}
                    onFieldsChange={(f) =>
                      updateRoute((r) => ({ ...r, requestBody: f }))
                    }
                    onRawChange={(s) =>
                      updateRoute((r) => ({
                        ...r,
                        requestBodyRaw: s,
                      }))
                    }
                    onDescriptionChange={(s) =>
                      updateRoute((r) => ({
                        ...r,
                        requestBodyDescription: s,
                      }))
                    }
                    tabId="req"
                  />
                </SectionBlock>}

                {/* ── Response ────────────────────────────────────────── */}
                {false && <SectionBlock title="Response">
                  <ResponseSection
                    responses={selected.responses}
                    onChange={(r) =>
                      updateRoute((route) => ({
                        ...route,
                        responses: r,
                      }))
                    }
                  />
                </SectionBlock>}
              </motion.div>
            ) : (
              <div className="flex h-full items-center justify-center text-white/20 text-sm">
                Selecione uma rota
              </div>
            )}
          </AnimatePresence>
        </main>

        {/* ── Resize handle ────────────────────────────────────────────────── */}
        {view === "route" && selected && (
          <div
            className="w-1 shrink-0 cursor-col-resize group hidden xl:flex items-center justify-center hover:bg-white/5 transition-colors"
            onMouseDown={handleResizeStart}
          >
            <GripVerticalIcon className="size-3 text-white/10 group-hover:text-white/30 transition-colors" />
          </div>
        )}

        {/* ── Right panel ──────────────────────────────────────────────────── */}
        {view === "route" && selected && (
          <aside
            data-entry
            style={{ width: rightWidth }}
            className="hidden shrink-0 flex-col border-l border-white/6 opacity-0 xl:flex"
          >
            <div className="flex-1 overflow-y-auto py-5 space-y-5">
              {/* Request example */}
              <div className="px-4">
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold ${METHOD_COLOR[selected.method].text}`}
                  >
                    {selected.method}
                  </span>
                  <span className="font-mono text-[11px] text-white/35 truncate">
                    {selected.path}
                    {selected.queryParams.some((p) => p.key) && (
                      <span className="text-white/20">?...</span>
                    )}
                  </span>
                </div>

                {/* Language tabs */}
                <div className="flex border-b border-white/6 mb-0">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setCodeLang(l.id)}
                      className={[
                        "relative px-3 py-2 text-[11px] transition-colors",
                        codeLang === l.id
                          ? "text-white"
                          : "text-white/25 hover:text-white/50",
                      ].join(" ")}
                    >
                      {l.label}
                      {codeLang === l.id && (
                        <motion.div
                          layoutId="lang-tab"
                          className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-white/70"
                        />
                      )}
                    </button>
                  ))}
                </div>
                <div className="rounded-lg rounded-tl-none border border-white/6 border-t-0 bg-white/2 p-4">
                  <CodeBlock code={codeExample} maxLines={15} />
                </div>
              </div>

              {/* Response example */}
              {selected.responses.length > 0 && (
                <div className="px-4">
                  <p className="mb-2 text-[13px] text-white/50">
                    Response example
                  </p>

                  <div className="flex border-b border-white/6">
                    {selected.responses.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setPreviewResponseId(r.id)}
                        className={[
                          "relative px-3 py-2 font-mono text-[11px] transition-colors",
                          previewResponseId === r.id
                            ? statusColor(r.statusCode)
                            : "text-white/25 hover:text-white/50",
                        ].join(" ")}
                      >
                        {r.statusCode}
                        {getStatusText(r.statusCode) && (
                          <span className="ml-1 font-sans text-[10px] text-white/25">
                            {getStatusText(r.statusCode)}
                          </span>
                        )}
                        {previewResponseId === r.id && (
                          <motion.div
                            layoutId="preview-res-tab"
                            className={`absolute bottom-0 left-0 right-0 h-[1.5px] ${statusBg(r.statusCode)}`}
                          />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-lg rounded-tl-none border border-white/6 border-t-0 bg-white/2 p-4">
                    <CodeBlock
                      code={previewResponse?.bodyRaw ?? ""}
                      maxLines={10}
                    />
                  </div>
                </div>
              )}

              {/* Route meta */}
              <div className="mx-4 rounded-lg border border-white/6 bg-white/2 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">
                    Headers
                  </span>
                  <span className="font-mono text-[11px] text-white/30">
                    {selected.headers.filter((h) => h.enabled).length} active
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">
                    Responses
                  </span>
                  <span className="font-mono text-[11px] text-white/30">
                    {selected.responses.map((r) => r.statusCode).join(", ")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">
                    Env
                  </span>
                  <span className="font-mono text-[11px] text-white/30">
                    {projEnvironment}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">
                    Versao
                  </span>
                  <span className="font-mono text-[11px] text-white/30">
                    {activeVersion?.name}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
