"use client";

import {
  ArrowLeftIcon,
  PlusIcon,
  Trash2Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  SearchIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import type { Organization, Project, ProjectRoute } from "@/lib/mock-data";

// ─── Constants ─────────────────────────────────────────────────────────────────
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

const METHOD_COLOR: Record<
  ProjectRoute["method"],
  { text: string; bg: string }
> = {
  GET: { text: "text-emerald-400", bg: "bg-emerald-500/10" },
  POST: { text: "text-sky-400", bg: "bg-sky-500/10" },
  PUT: { text: "text-amber-400", bg: "bg-amber-500/10" },
  PATCH: { text: "text-amber-400", bg: "bg-amber-500/10" },
  DELETE: { text: "text-rose-400", bg: "bg-rose-500/10" },
};

type Tab = "code" | "form";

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
        "outline-none break-words",
        mono ? "font-mono" : "",
        "empty:before:content-[attr(data-placeholder)] empty:before:text-white/20",
        className,
      ].join(" ")}
    />
  );
}

// ─── Code block with line numbers ─────────────────────────────────────────────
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
    <div className="flex gap-0 border-b border-white/[0.06]">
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

// ─── Field row ─────────────────────────────────────────────────────────────────
function FieldRow({
  name,
  description,
  type,
  required,
  expandable,
}: {
  name: string;
  description: string;
  type?: string;
  required?: boolean;
  expandable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const dot = name.indexOf(".");
  const base = dot >= 0 ? name.slice(0, dot) : name;
  const suffix = dot >= 0 ? name.slice(dot) : "";

  return (
    <div className="border-t border-white/[0.05]">
      <div
        className={`flex items-center gap-2 px-4 py-2.5 ${expandable ? "cursor-pointer hover:bg-white/[0.02]" : ""}`}
        onClick={() => expandable && setOpen((v) => !v)}
      >
        {expandable && (
          <ChevronDownIcon
            className={`size-3 shrink-0 text-white/30 transition-transform ${open ? "" : "-rotate-90"}`}
          />
        )}
        <span className="font-mono text-[13px] text-white/50 flex-1">
          {base}
          {suffix && (
            <strong className="font-semibold text-white/80">{suffix}</strong>
          )}
        </span>
        {type && (
          <span className="flex items-center gap-1.5">
            <span className="text-[12px] text-white/30">{type}</span>
            <ChevronDownIcon className="size-3 text-white/20" />
          </span>
        )}
        {required && <span className="text-rose-400 text-[13px]">★</span>}
      </div>
      <p className="px-4 pb-3 text-[13px] leading-relaxed text-white/40">
        {description}
      </p>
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
        active ? "bg-white/[0.06]" : "hover:bg-white/[0.03]",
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

// ─── Main ──────────────────────────────────────────────────────────────────────
export function ProjectApiStudio({
  organization,
  project,
}: {
  organization: Organization;
  project: Project;
}) {
  const [routes, setRoutes] = useState<ProjectRoute[]>(project.routes);
  const [selectedId, setSelectedId] = useState(project.routes[0]?.id ?? "");
  const [saved, setSaved] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<"sections" | "endpoints">(
    "endpoints",
  );
  const [reqTab, setReqTab] = useState<Tab>("form");
  const [resTab, setResTab] = useState<Tab>("code");
  const [resStatus, setResStatus] = useState("200");
  const [query, setQuery] = useState("");

  const selected = routes.find((r) => r.id === selectedId) ?? routes[0] ?? null;
  const filtered = routes.filter(
    (r) =>
      r.name.toLowerCase().includes(query.toLowerCase()) ||
      r.path.toLowerCase().includes(query.toLowerCase()),
  );

  function update(field: keyof ProjectRoute, value: string | number) {
    if (!selected) return;
    setRoutes((rs) =>
      rs.map((r) => (r.id === selected.id ? { ...r, [field]: value } : r)),
    );
  }

  function addRoute() {
    const id = `route-${Date.now()}`;
    const r: ProjectRoute = {
      id,
      name: "Nova rota",
      method: "GET",
      path: "/v1/new-route",
      summary: "",
      auth: "private",
      requestBody: '{\n  "key": "value"\n}',
      pathParams: '{\n  "id": "resource_123"\n}',
      responseStatus: 200,
      responseBody: '{\n  "ok": true\n}',
    };
    setRoutes((rs) => [...rs, r]);
    setSelectedId(id);
  }

  function deleteRoute(id: string) {
    const next = routes.filter((r) => r.id !== id);
    setRoutes(next);
    setSelectedId(next[0]?.id ?? "");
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

  const curlPreview = selected
    ? `curl --request ${selected.method} \\\n  --url ${project.baseUrl}${selected.path} \\\n  --header 'Authorization: Bearer <token>' \\\n  --header 'Content-Type: application/json' \\\n  --data '${selected.requestBody}'`
    : "";

  return (
    <div className="flex h-screen flex-col bg-[#0f0f10] text-white antialiased overflow-hidden">
      {/* ── Top bar ──────────────────────────────────────────────────────────── */}
      <header
        data-entry
        className="flex shrink-0 items-center justify-between border-b border-white/[0.06] px-5 py-3 opacity-0"
      >
        <div className="flex items-center gap-3">
          <Link
            href={`/organizations/${organization.id}`}
            className="flex items-center gap-1.5 text-white/30 hover:text-white/60 transition-colors"
          >
            <ArrowLeftIcon className="size-3.5" />
          </Link>
          <span className="text-[14px] font-medium text-white">
            {project.name}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {["History", "Settings", "Preview"].map((label) => (
            <button
              key={label}
              type="button"
              className="px-3 py-1.5 text-[12px] text-white/35 hover:text-white/70 transition-colors"
            >
              {label}
            </button>
          ))}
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
          className="flex w-56 shrink-0 flex-col border-r border-white/[0.06] opacity-0"
        >
          {/* Tabs */}
          <div className="flex border-b border-white/[0.06]">
            {(["sections", "endpoints"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSidebarTab(t)}
                className={[
                  "relative flex-1 py-3 text-[12px] capitalize transition-colors",
                  sidebarTab === t
                    ? "text-white"
                    : "text-white/30 hover:text-white/60",
                ].join(" ")}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
                {sidebarTab === t && (
                  <motion.div
                    layoutId="sidebar-tab"
                    className="absolute bottom-0 left-0 right-0 h-px bg-white/60"
                  />
                )}
              </button>
            ))}
            <button
              type="button"
              className="px-3 text-white/20 hover:text-white/50 transition-colors"
            >
              <PlusIcon className="size-3.5" />
            </button>
          </div>

          {/* Search */}
          <div className="relative px-3 py-2.5 border-b border-white/[0.05]">
            <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 size-3 text-white/20" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent pl-6 text-[12px] text-white placeholder-white/20 outline-none"
            />
          </div>

          {/* Route groups */}
          <div className="flex-1 overflow-y-auto py-2 px-2">
            <p className="mb-1 px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/20">
              {organization.name}
            </p>
            <div className="space-y-0.5">
              {filtered.map((route) => (
                <RouteItem
                  key={route.id}
                  route={route}
                  active={route.id === selected?.id}
                  onClick={() => setSelectedId(route.id)}
                />
              ))}
            </div>

            <div className="mt-4 border-t border-white/[0.05] pt-3">
              <button
                type="button"
                onClick={addRoute}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-[12px] text-white/25 hover:text-white/50 transition-colors"
              >
                <PlusIcon className="size-3" />
                Add endpoint
              </button>
            </div>
          </div>
        </aside>

        {/* ── Center editor ────────────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="px-10 py-8 max-w-2xl"
              >
                {/* Route title — inline edit */}
                <div className="mb-6">
                  <h1 className="text-2xl font-normal text-white leading-snug">
                    <Editable
                      value={selected.name}
                      onChange={(v) => update("name", v)}
                      placeholder="Route name"
                      className="text-2xl font-normal"
                    />
                  </h1>
                  <div className="mt-1 flex items-center gap-2">
                    <select
                      value={selected.method}
                      onChange={(e) =>
                        update(
                          "method",
                          e.target.value as ProjectRoute["method"],
                        )
                      }
                      className={`bg-transparent border-none outline-none font-mono text-[12px] font-semibold cursor-pointer ${METHOD_COLOR[selected.method].text}`}
                    >
                      {METHODS.map((m) => (
                        <option key={m} value={m} className="bg-[#0f0f10]">
                          {m}
                        </option>
                      ))}
                    </select>
                    <Editable
                      value={selected.path}
                      onChange={(v) => update("path", v)}
                      placeholder="/v1/resource/{id}"
                      className="text-[13px] text-white/40 font-mono"
                      mono
                    />
                  </div>
                  <p className="mt-2">
                    <Editable
                      value={selected.summary}
                      onChange={(v) => update("summary", v)}
                      placeholder="Add a description..."
                      className="text-[13px] text-white/30"
                    />
                  </p>
                </div>

                {/* ── Request ──────────────────────────────────────────────── */}
                <section className="mb-8">
                  <h2 className="mb-1 text-lg font-normal text-white">
                    Request
                  </h2>
                  <div className="mb-4 flex items-center gap-4">
                    <div>
                      <span className="text-[12px] text-white/30 mr-2">
                        Auth
                      </span>
                      <select
                        value={selected.auth}
                        onChange={(e) =>
                          update("auth", e.target.value as ProjectRoute["auth"])
                        }
                        className="bg-transparent border-none outline-none text-[12px] text-white/50 cursor-pointer"
                      >
                        <option value="private" className="bg-[#0f0f10]">
                          Private
                        </option>
                        <option value="public" className="bg-[#0f0f10]">
                          Public
                        </option>
                      </select>
                    </div>
                  </div>

                  <h3 className="mb-1 text-[14px] font-normal text-white/80">
                    Body
                  </h3>
                  <p className="mb-3">
                    <span className="text-[13px] text-white/20">
                      Add a description...
                    </span>
                  </p>

                  <div className="rounded-xl border border-white/[0.07] overflow-hidden">
                    <ViewTabs id="req" active={reqTab} onChange={setReqTab} />
                    <div className="p-4">
                      {reqTab === "code" ? (
                        <textarea
                          value={selected.requestBody}
                          onChange={(e) =>
                            update("requestBody", e.target.value)
                          }
                          rows={8}
                          className="w-full bg-transparent font-mono text-[12px] text-white/60 outline-none resize-none leading-relaxed placeholder-white/15"
                          placeholder={"{\n  \n}"}
                        />
                      ) : (
                        <div>
                          <FieldRow
                            name="source"
                            type="object"
                            description="A token, like the ones returned by your auth provider. Will be automatically validated."
                            expandable
                          />
                          <FieldRow
                            name="source.object"
                            description="The type of payment source. Should be card."
                          />
                          <FieldRow
                            name="source.number"
                            description="Required when adding a card to an account. The card (which must be a debit card) can be used as a transfer destination."
                            required
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* ── Response ─────────────────────────────────────────────── */}
                <section>
                  <h2 className="mb-1 text-lg font-normal text-white">
                    Response
                  </h2>
                  <p className="mb-4">
                    <span className="text-[13px] text-white/20">
                      Add a description...
                    </span>
                  </p>

                  {/* Status tabs */}
                  <div className="flex items-center border-b border-white/[0.06] mb-0">
                    {["200", "400", "Default"].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setResStatus(s)}
                        className={[
                          "relative px-4 py-2.5 font-mono text-[12px] transition-colors",
                          resStatus === s
                            ? s === "200"
                              ? "text-emerald-400"
                              : s === "400"
                                ? "text-rose-400"
                                : "text-white/70"
                            : "text-white/25 hover:text-white/50",
                        ].join(" ")}
                      >
                        {s}
                        {resStatus === s && (
                          <motion.div
                            layoutId="res-status"
                            className={`absolute bottom-0 left-0 right-0 h-[1.5px] ${
                              s === "200"
                                ? "bg-emerald-400"
                                : s === "400"
                                  ? "bg-rose-400"
                                  : "bg-white/50"
                            }`}
                          />
                        )}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={addRoute}
                      className="ml-auto px-3 text-white/20 hover:text-white/50 transition-colors"
                    >
                      <PlusIcon className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRoute(selected.id)}
                      className="px-3 text-white/20 hover:text-rose-400 transition-colors"
                    >
                      <Trash2Icon className="size-3.5" />
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/[0.07] overflow-hidden mt-0 rounded-tl-none rounded-tr-none border-t-0">
                    <ViewTabs id="res" active={resTab} onChange={setResTab} />
                    <div className="p-4">
                      {resTab === "code" ? (
                        <textarea
                          value={selected.responseBody}
                          onChange={(e) =>
                            update("responseBody", e.target.value)
                          }
                          rows={8}
                          className="w-full bg-transparent font-mono text-[12px] text-white/60 outline-none resize-none leading-relaxed"
                        />
                      ) : (
                        <div>
                          <FieldRow
                            name="source"
                            description="A token, like the ones returned by your auth provider. Will be automatically validated."
                            required
                          />
                          <FieldRow
                            name="source.object"
                            description="The type of payment source. Should be card."
                          />
                          <div className="border-t border-white/[0.05]">
                            <div className="px-4 py-2.5 grid grid-cols-2 gap-3">
                              <span className="text-[13px] text-white/20">
                                Key
                              </span>
                              <span className="text-[13px] text-white/20">
                                Description
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              </motion.div>
            ) : (
              <div className="flex h-full items-center justify-center text-white/20 text-sm">
                Selecione uma rota
              </div>
            )}
          </AnimatePresence>
        </main>

        {/* ── Right panel: cURL + response preview ─────────────────────────── */}
        {selected && (
          <aside
            data-entry
            className="hidden w-80 shrink-0 flex-col border-l border-white/[0.06] opacity-0 xl:flex xl:w-[340px]"
          >
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
              {/* cURL */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[11px] font-semibold ${METHOD_COLOR[selected.method].text}`}
                    >
                      {selected.method}
                    </span>
                    <span className="font-mono text-[11px] text-white/35 truncate max-w-[180px]">
                      {selected.path}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-white/25">
                    cURL
                  </span>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
                  <CodeBlock code={curlPreview} maxLines={13} />
                </div>
              </div>

              {/* Response example */}
              <div>
                <p className="mb-2 text-[13px] text-white/50">
                  Response example
                </p>
                <div className="flex items-center gap-0 border-b border-white/[0.06] mb-0">
                  {["200", "400"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setResStatus(s)}
                      className={[
                        "relative px-4 py-2 font-mono text-[12px] transition-colors",
                        resStatus === s
                          ? s === "200"
                            ? "text-emerald-400"
                            : "text-rose-400"
                          : "text-white/25 hover:text-white/50",
                      ].join(" ")}
                    >
                      {s}
                      {resStatus === s && (
                        <motion.div
                          layoutId="preview-status"
                          className={`absolute bottom-0 left-0 right-0 h-px ${s === "200" ? "bg-emerald-400" : "bg-rose-400"}`}
                        />
                      )}
                    </button>
                  ))}
                </div>
                <div className="rounded-lg rounded-tl-none border border-white/[0.06] border-t-0 bg-white/[0.02] p-4">
                  <CodeBlock code={selected.responseBody} maxLines={8} />
                </div>
              </div>

              {/* Route meta */}
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">
                    Auth
                  </span>
                  <span
                    className={`font-mono text-[11px] ${selected.auth === "private" ? "text-amber-400" : "text-emerald-400"}`}
                  >
                    {selected.auth}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">
                    Status
                  </span>
                  <input
                    type="number"
                    value={selected.responseStatus}
                    onChange={(e) =>
                      update("responseStatus", Number(e.target.value))
                    }
                    className="bg-transparent font-mono text-[11px] text-white/50 outline-none text-right w-16"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">
                    Env
                  </span>
                  <span className="font-mono text-[11px] text-white/30">
                    {project.environment}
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
