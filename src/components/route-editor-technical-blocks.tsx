"use client";

import {
  ChevronDownIcon,
  PlusIcon,
  ToggleLeftIcon,
  ToggleRightIcon,
  Trash2Icon,
} from "lucide-react";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import type {
  Field,
  FieldType,
  HeaderEntry,
  ParamEntry,
  ResponseDefinition,
} from "@/lib/mock-data";
import {
  createEmptyField,
  createHeaderId,
  createParamId,
  createResponseId,
  fieldsToJson,
  jsonToFields,
  mergeFieldsMeta,
} from "@/lib/field-utils";

const FIELD_TYPES: FieldType[] = [
  "string",
  "number",
  "boolean",
  "object",
  "array",
  "null",
];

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

type Tab = "code" | "form";

function Editable({
  value,
  onChange,
  placeholder,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isFocused = useRef(false);

  useEffect(() => {
    if (ref.current && !isFocused.current && ref.current.textContent !== value) {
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
        "empty:before:content-[attr(data-placeholder)] empty:before:text-white/20",
        className,
      ].join(" ")}
    />
  );
}

function ViewTabs({
  id,
  active,
  onChange,
}: {
  id: string;
  active: Tab;
  onChange: (tab: Tab) => void;
}) {
  return (
    <div className="flex gap-0 border-b border-white/6">
      {(["code", "form"] as Tab[]).map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onChange(tab)}
          className={[
            "relative px-4 py-2.5 text-[12px] transition-colors duration-150",
            active === tab
              ? "text-white"
              : "text-white/30 hover:text-white/60",
          ].join(" ")}
        >
          {tab === "code" ? "Code view" : "Form view"}
          {active === tab && (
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

export function HeadersEditor({
  headers,
  onChange,
}: {
  headers: HeaderEntry[];
  onChange: (headers: HeaderEntry[]) => void;
}) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMenu) return;

    function handleClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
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
    onChange(headers.map((header) => (
      header.id === id ? { ...header, [field]: value } : header
    )));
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
    onChange(headers.filter((header) => header.id !== id));
  }

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-white/7">
        <div className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-2 border-b border-white/6 px-4 py-2 text-[11px] uppercase tracking-wider text-white/25">
          <span>Key</span>
          <span>Value</span>
          <span>Description</span>
          <span className="w-6" />
          <span className="w-6" />
        </div>

        {headers.map((header) => (
          <div
            key={header.id}
            className={[
              "grid grid-cols-[1fr_1fr_1fr_auto_auto] items-center gap-2 border-b border-white/5 px-4 py-2.5",
              header.enabled ? "" : "opacity-40",
            ].join(" ")}
          >
            <input
              value={header.key}
              onChange={(e) => updateHeader(header.id, "key", e.target.value)}
              placeholder="Header-Name"
              className="bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/15"
            />
            <input
              value={header.value}
              onChange={(e) => updateHeader(header.id, "value", e.target.value)}
              placeholder="value"
              className="bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/15"
            />
            <input
              value={header.description}
              onChange={(e) =>
                updateHeader(header.id, "description", e.target.value)
              }
              placeholder="Description"
              className="bg-transparent text-[12px] text-white/40 outline-none placeholder-white/15"
            />
            <button
              type="button"
              onClick={() => updateHeader(header.id, "enabled", !header.enabled)}
              className="text-white/25 transition-colors hover:text-white/50"
            >
              {header.enabled ? (
                <ToggleRightIcon className="size-4 text-emerald-400/60" />
              ) : (
                <ToggleLeftIcon className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => removeHeader(header.id)}
              className="text-white/20 transition-colors hover:text-rose-400"
            >
              <Trash2Icon className="size-3" />
            </button>
          </div>
        ))}
      </div>

      <div className="relative mt-1" ref={menuRef}>
        <button
          type="button"
          onClick={() => setShowMenu((value) => !value)}
          className="flex items-center gap-2 px-1 py-2 text-[12px] text-white/25 transition-colors hover:text-white/50"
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
              className="absolute left-0 top-full z-20 mt-1 w-80 overflow-hidden rounded-lg border border-white/8 bg-[#141415] shadow-xl"
            >
              <p className="border-b border-white/6 px-4 py-2 text-[10px] uppercase tracking-wider text-white/25">
                Common headers
              </p>
              {COMMON_HEADERS.map((header) => (
                <button
                  key={header.key}
                  type="button"
                  onClick={() => addCommonHeader(header)}
                  className="flex w-full items-start gap-3 border-b border-white/4 px-4 py-3 text-left transition-colors hover:bg-white/4"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[12px] text-white/70">
                      {header.key}
                    </p>
                    <p className="truncate text-[11px] text-white/30">
                      {header.value}
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/20">
                      {header.description}
                    </p>
                  </div>
                </button>
              ))}
              <button
                type="button"
                onClick={addCustomHeader}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-white/4"
              >
                <PlusIcon className="size-3 text-white/30" />
                <span className="text-[12px] text-white/40">
                  Custom header...
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ParamsEditor({
  params,
  onChange,
  addLabel,
}: {
  params: ParamEntry[];
  onChange: (params: ParamEntry[]) => void;
  addLabel: string;
}) {
  function updateParam(
    id: string,
    field: keyof ParamEntry,
    value: string | boolean,
  ) {
    onChange(params.map((param) => (
      param.id === id ? { ...param, [field]: value } : param
    )));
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
    onChange(params.filter((param) => param.id !== id));
  }

  if (params.length === 0) {
    return (
      <button
        type="button"
        onClick={addParam}
        className="flex items-center gap-2 text-[12px] text-white/25 transition-colors hover:text-white/50"
      >
        <PlusIcon className="size-3" />
        {addLabel}
      </button>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/7">
      <div className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-2 border-b border-white/6 px-4 py-2 text-[11px] uppercase tracking-wider text-white/25">
        <span>Key</span>
        <span>Value</span>
        <span>Description</span>
        <span className="w-16 text-center">Required</span>
        <span className="w-5" />
      </div>

      {params.map((param) => (
        <div
          key={param.id}
          className="grid grid-cols-[1fr_1fr_1fr_auto_auto] items-center gap-2 border-b border-white/5 px-4 py-2.5"
        >
          <input
            value={param.key}
            onChange={(e) => updateParam(param.id, "key", e.target.value)}
            placeholder="key"
            className="bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/15"
          />
          <input
            value={param.value}
            onChange={(e) => updateParam(param.id, "value", e.target.value)}
            placeholder="value"
            className="bg-transparent font-mono text-[12px] text-white/60 outline-none placeholder-white/15"
          />
          <input
            value={param.description}
            onChange={(e) => updateParam(param.id, "description", e.target.value)}
            placeholder="Description"
            className="bg-transparent text-[12px] text-white/40 outline-none placeholder-white/15"
          />
          <button
            type="button"
            onClick={() => updateParam(param.id, "required", !param.required)}
            className={[
              "w-16 text-center text-[13px] transition-colors",
              param.required
                ? "text-rose-400"
                : "text-white/15 hover:text-white/30",
            ].join(" ")}
          >
            *
          </button>
          <button
            type="button"
            onClick={() => removeParam(param.id)}
            className="w-5 text-white/20 transition-colors hover:text-rose-400"
          >
            <Trash2Icon className="size-3" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addParam}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-[12px] text-white/25 transition-colors hover:text-white/50"
      >
        <PlusIcon className="size-3" />
        {addLabel}
      </button>
    </div>
  );
}

function FieldEditor({
  fields,
  onChange,
  depth = 0,
}: {
  fields: Field[];
  onChange: (fields: Field[]) => void;
  depth?: number;
}) {
  function updateField(id: string, updates: Partial<Field>) {
    onChange(
      fields.map((field) => {
        if (field.id !== id) return field;
        const updated = { ...field, ...updates };
        if ((updates.type === "object" || updates.type === "array") && !updated.children) {
          updated.children = [];
        }
        if (updates.type && updates.type !== "object" && updates.type !== "array") {
          updated.children = undefined;
        }
        return updated;
      }),
    );
  }

  function removeField(id: string) {
    onChange(fields.filter((field) => field.id !== id));
  }

  function addField() {
    onChange([...fields, createEmptyField()]);
  }

  function updateChildren(parentId: string, children: Field[]) {
    onChange(
      fields.map((field) =>
        field.id === parentId ? { ...field, children } : field,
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
        className="flex w-full items-center gap-2 px-4 py-2.5 text-[12px] text-white/25 transition-colors hover:text-white/50"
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
          <button type="button" onClick={() => setOpen((value) => !value)}>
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
          className="shrink-0 cursor-pointer bg-transparent text-[11px] text-white/30 outline-none"
        >
          {FIELD_TYPES.map((type) => (
            <option key={type} value={type} className="bg-[#0f0f10]">
              {type}
            </option>
          ))}
        </select>

        {!hasChildren && (
          <input
            value={field.value}
            onChange={(e) => onUpdate({ value: e.target.value })}
            placeholder="value"
            className="min-w-0 flex-1 bg-transparent font-mono text-[12px] text-white/40 outline-none placeholder-white/10"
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
            "shrink-0 text-[12px] transition-colors",
            field.required
              ? "text-rose-400"
              : "text-white/15 hover:text-white/30",
          ].join(" ")}
        >
          *
        </button>

        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 text-white/20 transition-colors hover:text-rose-400"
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

export function BodySection({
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
  onFieldsChange: (fields: Field[]) => void;
  onRawChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  tabId: string;
}) {
  const [tab, setTab] = useState<Tab>("form");
  const [jsonError, setJsonError] = useState(false);
  const lastSource = useRef<"code" | "form">("form");

  function handleTabChange(nextTab: Tab) {
    if (nextTab === "form" && lastSource.current === "code") {
      const parsed = jsonToFields(raw);
      if (parsed.length > 0 || raw.trim() === "{}" || raw.trim() === "[]") {
        onFieldsChange(mergeFieldsMeta(parsed, fields));
        setJsonError(false);
      } else if (raw.trim() !== "") {
        setJsonError(true);
      }
    } else if (nextTab === "code" && lastSource.current === "form") {
      onRawChange(fieldsToJson(fields));
      setJsonError(false);
    }
    setTab(nextTab);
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

      <div className="overflow-hidden rounded-xl border border-white/7">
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
              className="w-full resize-none bg-transparent font-mono text-[12px] leading-relaxed text-white/60 outline-none placeholder-white/15"
              placeholder={"{\n  \n}"}
            />
          ) : (
            <div>
              {jsonError && (
                <p className="mb-2 text-[11px] text-rose-400/70">
                  Invalid JSON, showing last valid version
                </p>
              )}
              <FieldEditor
                fields={fields}
                onChange={(nextFields) => {
                  lastSource.current = "form";
                  onFieldsChange(nextFields);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ResponseSection({
  responses,
  onChange,
}: {
  responses: ResponseDefinition[];
  onChange: (responses: ResponseDefinition[]) => void;
}) {
  const [activeId, setActiveId] = useState(responses[0]?.id ?? "");
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);
  const active = responses.find((response) => response.id === activeId) ?? responses[0];

  useEffect(() => {
    if (!showAddMenu) return;

    function handleClick(event: MouseEvent) {
      if (
        addMenuRef.current &&
        !addMenuRef.current.contains(event.target as Node)
      ) {
        setShowAddMenu(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showAddMenu]);

  useEffect(() => {
    if (!responses.some((response) => response.id === activeId)) {
      setActiveId(responses[0]?.id ?? "");
    }
  }, [responses, activeId]);

  function updateResponse(
    id: string,
    updater: (response: ResponseDefinition) => ResponseDefinition,
  ) {
    onChange(
      responses.map((response) =>
        response.id === id ? updater(response) : response,
      ),
    );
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
    const next = responses.filter((response) => response.id !== id);
    onChange(next);
    if (activeId === id) {
      setActiveId(next[0]?.id ?? "");
    }
  }

  function handleDragStart(event: DragEvent, idx: number) {
    setDragIdx(idx);
    event.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(event: DragEvent, idx: number) {
    event.preventDefault();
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
        {responses.map((response, idx) => (
          <button
            key={response.id}
            type="button"
            draggable
            onDragStart={(event) => handleDragStart(event, idx)}
            onDragOver={(event) => handleDragOver(event, idx)}
            onDragEnd={handleDragEnd}
            onClick={() => setActiveId(response.id)}
            className={[
              "relative flex cursor-grab select-none items-center gap-1.5 px-4 py-2.5 font-mono text-[12px] transition-all active:cursor-grabbing",
              response.id === activeId
                ? statusColor(response.statusCode)
                : "text-white/25 hover:text-white/50",
              dragIdx === idx ? "opacity-40" : "",
            ].join(" ")}
          >
            {response.statusCode}
            {getStatusText(response.statusCode) && (
              <span className="font-sans text-[11px] text-white/30">
                {getStatusText(response.statusCode)}
              </span>
            )}
            {response.id === activeId && (
              <motion.div
                layoutId="res-status"
                className={`absolute bottom-0 left-0 right-0 h-[1.5px] ${statusBg(response.statusCode)}`}
              />
            )}
          </button>
        ))}

        <div className="relative ml-auto" ref={addMenuRef}>
          <button
            type="button"
            onClick={() => setShowAddMenu((value) => !value)}
            className="px-3 py-2.5 text-white/20 transition-colors hover:text-white/50"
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
                className="absolute right-0 top-full z-20 mt-1 max-h-64 w-52 overflow-y-auto rounded-lg border border-white/8 bg-[#141415] shadow-xl"
              >
                {Object.entries(HTTP_STATUS_TEXT).map(([code, text]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => addResponseWithCode(Number(code))}
                    className="flex w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-white/4"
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
            className="px-3 text-white/20 transition-colors hover:text-rose-400"
          >
            <Trash2Icon className="size-3.5" />
          </button>
        )}
      </div>

      {active && (
        <div className="mt-0 overflow-hidden rounded-xl rounded-tl-none rounded-tr-none border border-white/7 border-t-0">
          <div className="flex items-center gap-3 border-b border-white/6 px-4 py-2.5">
            <span className="shrink-0 text-[11px] uppercase tracking-wider text-white/25">
              Status
            </span>
            <select
              value={active.statusCode}
              onChange={(e) =>
                updateResponse(active.id, (response) => ({
                  ...response,
                  statusCode: Number(e.target.value),
                }))
              }
              className={`cursor-pointer bg-transparent font-mono text-[12px] outline-none ${statusColor(active.statusCode)}`}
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
            onFieldsChange={(fields) =>
              updateResponse(active.id, (response) => ({ ...response, body: fields }))
            }
            onRawChange={(value) =>
              updateResponse(active.id, (response) => ({ ...response, bodyRaw: value }))
            }
            onDescriptionChange={(value) =>
              updateResponse(active.id, (response) => ({
                ...response,
                description: value,
              }))
            }
            tabId={`res-${active.id}`}
          />
        </div>
      )}
    </div>
  );
}
