"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import type EditorJS from "@editorjs/editorjs";
import type {
  ApiMethod,
  Field,
  HeaderEntry,
  ParamEntry,
  ResponseDefinition,
  RouteSection,
} from "@/lib/mock-data";
import { syncPathParams } from "@/lib/field-utils";
import {
  BodySection,
  HeadersEditor,
  ParamsEditor,
  ResponseSection,
} from "@/components/route-editor-technical-blocks";

export type RouteEditorData = {
  method: ApiMethod;
  name: string;
  path: string;
  summary: string;
  sectionId?: string;
  headers: HeaderEntry[];
  queryParams: ParamEntry[];
  pathParams: ParamEntry[];
  requestBody: Field[];
  requestBodyRaw: string;
  requestBodyDescription: string;
  responses: ResponseDefinition[];
};

type RouteEditorPatch = Partial<RouteEditorData>;

const BLOCK_ORDER = [
  "methodTitle",
  "path",
  "description",
  "sectionAssignment",
  "headers",
  "pathParams",
  "queryParams",
  "requestBody",
  "response",
] as const;

const METHOD_STYLES: Record<
  ApiMethod,
  { color: string; bg: string; border: string }
> = {
  GET: {
    color: "#34d399",
    bg: "rgba(52,211,153,0.1)",
    border: "rgba(52,211,153,0.3)",
  },
  POST: {
    color: "#38bdf8",
    bg: "rgba(56,189,248,0.1)",
    border: "rgba(56,189,248,0.3)",
  },
  PUT: {
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.1)",
    border: "rgba(251,191,36,0.3)",
  },
  PATCH: {
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.1)",
    border: "rgba(251,191,36,0.3)",
  },
  DELETE: {
    color: "#fb7185",
    bg: "rgba(251,113,133,0.1)",
    border: "rgba(251,113,133,0.3)",
  },
};

const METHODS: ApiMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE"];

function SectionShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-8 pt-4">
      <h2 className="mb-3 text-[14px] font-medium uppercase tracking-[0.08em] text-white/80">
        {title}
      </h2>
      {children}
    </section>
  );
}

class MethodTitleBlock {
  static get toolbox() {
    return { title: "Method + Title", icon: "<b>MT</b>" };
  }

  private data: { method: ApiMethod; name: string };
  private wrapper!: HTMLDivElement;
  private dropdown!: HTMLDivElement;
  private pill!: HTMLButtonElement;
  private nameInput!: HTMLDivElement;
  private dropdownOpen = false;

  constructor({
    data,
  }: {
    data: { method?: ApiMethod; name?: string };
  }) {
    this.data = {
      method: data?.method ?? "GET",
      name: data?.name ?? "",
    };
  }

  render(): HTMLElement {
    this.wrapper = document.createElement("div");
    this.wrapper.style.cssText =
      "display:flex;align-items:center;gap:12px;margin-bottom:4px;position:relative;";

    this.pill = document.createElement("button");
    this.pill.type = "button";
    this.updatePillStyle();
    this.pill.addEventListener("click", () => this.toggleDropdown());

    this.dropdown = document.createElement("div");
    this.dropdown.style.cssText =
      "position:absolute;top:calc(100% + 4px);left:0;background:#1a1a1b;border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:4px;z-index:100;display:none;flex-direction:column;gap:2px;min-width:100px;box-shadow:0 8px 24px rgba(0,0,0,0.4);";

    for (const method of METHODS) {
      const option = document.createElement("button");
      option.type = "button";
      const style = METHOD_STYLES[method];
      option.style.cssText = `display:block;width:100%;text-align:left;padding:6px 10px;border-radius:6px;font-family:monospace;font-size:12px;font-weight:700;color:${style.color};background:transparent;border:none;cursor:pointer;`;
      option.textContent = method;
      option.addEventListener("mouseenter", () => {
        option.style.background = style.bg;
      });
      option.addEventListener("mouseleave", () => {
        option.style.background = "transparent";
      });
      option.addEventListener("click", () => {
        this.data.method = method;
        this.updatePillStyle();
        this.closeDropdown();
      });
      this.dropdown.appendChild(option);
    }

    this.nameInput = document.createElement("div");
    this.nameInput.contentEditable = "true";
    this.nameInput.textContent = this.data.name;
    this.nameInput.setAttribute("data-placeholder", "Nome do endpoint");
    this.nameInput.style.cssText =
      "flex:1;font-size:26px;font-weight:600;color:#fff;outline:none;background:transparent;border:none;line-height:1.2;";
    this.nameInput.addEventListener("input", () => {
      this.data.name = this.nameInput.textContent ?? "";
    });

    const style = document.createElement("style");
    style.textContent = `
      [data-placeholder]:empty::before {
        content: attr(data-placeholder);
        color: rgba(255,255,255,0.18);
        pointer-events: none;
      }
    `;
    if (!document.head.querySelector("#notion-placeholder-style")) {
      style.id = "notion-placeholder-style";
      document.head.appendChild(style);
    }

    document.addEventListener("click", (event) => {
      if (this.dropdownOpen && !this.wrapper.contains(event.target as Node)) {
        this.closeDropdown();
      }
    });

    this.wrapper.appendChild(this.pill);
    this.wrapper.appendChild(this.dropdown);
    this.wrapper.appendChild(this.nameInput);

    return this.wrapper;
  }

  private updatePillStyle() {
    const style = METHOD_STYLES[this.data.method];
    this.pill.style.cssText = `font-family:monospace;font-size:12px;font-weight:700;color:${style.color};background:${style.bg};border:1px solid ${style.border};border-radius:6px;padding:4px 10px;cursor:pointer;white-space:nowrap;`;
    this.pill.textContent = `${this.data.method} ▾`;
  }

  private toggleDropdown() {
    this.dropdownOpen ? this.closeDropdown() : this.openDropdown();
  }

  private openDropdown() {
    this.dropdown.style.display = "flex";
    this.dropdownOpen = true;
  }

  private closeDropdown() {
    this.dropdown.style.display = "none";
    this.dropdownOpen = false;
  }

  save(): { method: ApiMethod; name: string } {
    return {
      method: this.data.method,
      name: this.nameInput.textContent?.trim() ?? "",
    };
  }
}

class PathBlock {
  static get toolbox() {
    return { title: "Path", icon: "<b>P</b>" };
  }

  private data: { path: string };
  private input!: HTMLInputElement;

  constructor({ data }: { data: { path?: string } }) {
    this.data = { path: data?.path ?? "" };
  }

  render(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.style.cssText =
      "display:flex;align-items:center;gap:8px;margin-bottom:4px;";

    const prefix = document.createElement("span");
    prefix.textContent = "PATH";
    prefix.style.cssText =
      "font-family:monospace;font-size:10px;font-weight:600;color:rgba(255,255,255,0.2);letter-spacing:0.1em;white-space:nowrap;";

    this.input = document.createElement("input");
    this.input.type = "text";
    this.input.value = this.data.path;
    this.input.placeholder = "/v1/resource/{id}";
    this.input.style.cssText =
      "flex:1;font-family:monospace;font-size:14px;color:rgba(255,255,255,0.65);background:transparent;border:none;outline:none;";
    this.input.addEventListener("input", () => {
      this.data.path = this.input.value;
    });

    const style = document.createElement("style");
    style.textContent =
      "input.notion-path::placeholder { color: rgba(255,255,255,0.18); }";
    this.input.classList.add("notion-path");
    if (!document.head.querySelector("#notion-path-style")) {
      style.id = "notion-path-style";
      document.head.appendChild(style);
    }

    wrapper.appendChild(prefix);
    wrapper.appendChild(this.input);
    return wrapper;
  }

  save(): { path: string } {
    return { path: this.input.value.trim() };
  }
}

class DescriptionBlock {
  static get toolbox() {
    return { title: "Description", icon: "<b>D</b>" };
  }

  private data: { text: string };
  private textarea!: HTMLTextAreaElement;

  constructor({ data }: { data: { text?: string } }) {
    this.data = { text: data?.text ?? "" };
  }

  static get enableLineBreaks() {
    return true;
  }

  render(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "margin-bottom:4px;";

    this.textarea = document.createElement("textarea");
    this.textarea.value = this.data.text;
    this.textarea.placeholder = "Adicione uma descricao...";
    this.textarea.rows = 2;
    this.textarea.style.cssText =
      "width:100%;resize:none;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.5);background:transparent;border:none;outline:none;font-family:inherit;overflow:hidden;";

    const autoResize = () => {
      this.textarea.style.height = "auto";
      this.textarea.style.height = `${this.textarea.scrollHeight}px`;
    };

    this.textarea.addEventListener("input", () => {
      this.data.text = this.textarea.value;
      autoResize();
    });

    setTimeout(autoResize, 0);

    const style = document.createElement("style");
    style.textContent =
      "textarea.notion-desc::placeholder { color: rgba(255,255,255,0.18); }";
    this.textarea.classList.add("notion-desc");
    if (!document.head.querySelector("#notion-desc-style")) {
      style.id = "notion-desc-style";
      document.head.appendChild(style);
    }

    wrapper.appendChild(this.textarea);
    return wrapper;
  }

  save(): { text: string } {
    return { text: this.textarea.value };
  }
}

type ToolConfig = {
  onPatch: (patch: RouteEditorPatch) => void;
  sections: RouteSection[];
  registerPathParamsBlock?: (block: PathParamsBlock) => void;
};

function buildEditorBlocks(data: RouteEditorData) {
  return [
    {
      type: "methodTitle",
      data: { method: data.method, name: data.name },
    },
    {
      type: "path",
      data: { path: data.path },
    },
    {
      type: "description",
      data: { text: data.summary },
    },
    {
      type: "sectionAssignment",
      data: { sectionId: data.sectionId },
    },
    {
      type: "headers",
      data: { headers: data.headers },
    },
    {
      type: "pathParams",
      data: { params: data.pathParams },
    },
    {
      type: "queryParams",
      data: { params: data.queryParams },
    },
    {
      type: "requestBody",
      data: {
        fields: data.requestBody,
        raw: data.requestBodyRaw,
        description: data.requestBodyDescription,
      },
    },
    {
      type: "response",
      data: { responses: data.responses },
    },
  ];
}

function normalizeEditorData(data: RouteEditorData, output: Awaited<ReturnType<EditorJS["save"]>>) {
  const blockMap = new Map<string, (typeof output.blocks)[number]>();

  for (const type of BLOCK_ORDER) {
    const block = output.blocks.find((item) => item.type === type);
    if (block) {
      blockMap.set(type, block);
    }
  }

  const nextPath =
    (blockMap.get("path")?.data as { path?: string } | undefined)?.path ??
    data.path;
  const nextPathParams = syncPathParams(nextPath, data.pathParams);

  return {
    method:
      (blockMap.get("methodTitle")?.data as { method?: ApiMethod } | undefined)
        ?.method ?? data.method,
    name:
      (blockMap.get("methodTitle")?.data as { name?: string } | undefined)
        ?.name ?? data.name,
    path: nextPath,
    summary:
      (blockMap.get("description")?.data as { text?: string } | undefined)
        ?.text ?? data.summary,
    sectionId:
      (
        blockMap.get("sectionAssignment")?.data as
          | { sectionId?: string }
          | undefined
      )?.sectionId ?? data.sectionId,
    headers:
      (blockMap.get("headers")?.data as { headers?: HeaderEntry[] } | undefined)
        ?.headers ?? data.headers,
    pathParams: nextPathParams,
    queryParams:
      (
        blockMap.get("queryParams")?.data as { params?: ParamEntry[] } | undefined
      )?.params ?? data.queryParams,
    requestBody:
      (
        blockMap.get("requestBody")?.data as { fields?: Field[] } | undefined
      )?.fields ?? data.requestBody,
    requestBodyRaw:
      (blockMap.get("requestBody")?.data as { raw?: string } | undefined)?.raw ??
      data.requestBodyRaw,
    requestBodyDescription:
      (
        blockMap.get("requestBody")?.data as { description?: string } | undefined
      )?.description ?? data.requestBodyDescription,
    responses:
      (
        blockMap.get("response")?.data as
          | { responses?: ResponseDefinition[] }
          | undefined
      )?.responses ?? data.responses,
  };
}

class SectionAssignmentBlock {
  static get toolbox() {
    return { title: "Section", icon: "<b>S</b>" };
  }

  private data: { sectionId?: string };
  private wrapper!: HTMLDivElement;
  private select!: HTMLSelectElement;
  private config: ToolConfig;

  constructor({
    data,
    config,
  }: {
    data: { sectionId?: string };
    config: ToolConfig;
  }) {
    this.data = { sectionId: data?.sectionId };
    this.config = config;
  }

  render(): HTMLElement {
    this.wrapper = document.createElement("div");
    this.wrapper.style.cssText =
      "display:flex;align-items:center;gap:10px;margin-top:8px;margin-bottom:4px;";

    const label = document.createElement("span");
    label.textContent = "SECTION";
    label.style.cssText =
      "font-family:monospace;font-size:10px;font-weight:600;color:rgba(255,255,255,0.2);letter-spacing:0.1em;white-space:nowrap;";

    this.select = document.createElement("select");
    this.select.value = this.data.sectionId ?? "";
    this.select.style.cssText =
      "background:transparent;border:none;outline:none;color:rgba(255,255,255,0.55);font-size:12px;cursor:pointer;";
    this.select.addEventListener("change", () => {
      this.data.sectionId = this.select.value || undefined;
      this.config.onPatch({ sectionId: this.data.sectionId });
    });

    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "Sem secao";
    emptyOption.style.background = "#0f0f10";
    this.select.appendChild(emptyOption);

    for (const section of this.config.sections) {
      const option = document.createElement("option");
      option.value = section.id;
      option.textContent = section.name;
      option.style.background = "#0f0f10";
      this.select.appendChild(option);
    }

    this.wrapper.appendChild(label);
    this.wrapper.appendChild(this.select);
    return this.wrapper;
  }

  save() {
    return { sectionId: this.select.value || undefined };
  }
}

class HeadersBlock {
  static get toolbox() {
    return { title: "Headers", icon: "<b>H</b>" };
  }

  private data: { headers: HeaderEntry[] };
  private wrapper!: HTMLDivElement;
  private root: Root | null = null;
  private config: ToolConfig;

  constructor({
    data,
    config,
  }: {
    data: { headers?: HeaderEntry[] };
    config: ToolConfig;
  }) {
    this.data = { headers: data?.headers ?? [] };
    this.config = config;
  }

  render(): HTMLElement {
    this.wrapper = document.createElement("div");
    this.root = createRoot(this.wrapper);
    this.renderReact();
    return this.wrapper;
  }

  private renderReact() {
    this.root?.render(
      <SectionShell title="Headers">
        <HeadersEditor
          headers={this.data.headers}
          onChange={(headers) => {
            this.data.headers = headers;
            this.renderReact();
            this.config.onPatch({ headers });
          }}
        />
      </SectionShell>,
    );
  }

  save() {
    return { headers: this.data.headers };
  }

  destroy() {
    const root = this.root;
    this.root = null;
    setTimeout(() => root?.unmount(), 0);
  }
}

class PathParamsBlock {
  static get toolbox() {
    return { title: "Path Params", icon: "<b>PP</b>" };
  }

  private data: { params: ParamEntry[] };
  private wrapper!: HTMLDivElement;
  private root: Root | null = null;
  private config: ToolConfig;

  constructor({
    data,
    config,
  }: {
    data: { params?: ParamEntry[] };
    config: ToolConfig;
  }) {
    this.data = { params: data?.params ?? [] };
    this.config = config;
    this.config.registerPathParamsBlock?.(this);
  }

  render(): HTMLElement {
    this.wrapper = document.createElement("div");
    this.root = createRoot(this.wrapper);
    this.renderReact();
    return this.wrapper;
  }

  updateParams(params: ParamEntry[]) {
    this.data.params = params;
    this.renderReact();
  }

  private renderReact() {
    this.root?.render(
      <SectionShell title="Path Parameters">
        <ParamsEditor
          params={this.data.params}
          onChange={(params) => {
            this.data.params = params;
            this.renderReact();
            this.config.onPatch({ pathParams: params });
          }}
          addLabel="Add path parameter"
        />
      </SectionShell>,
    );
  }

  save() {
    return { params: this.data.params };
  }

  destroy() {
    const root = this.root;
    this.root = null;
    setTimeout(() => root?.unmount(), 0);
  }
}

class QueryParamsBlock {
  static get toolbox() {
    return { title: "Query Params", icon: "<b>QP</b>" };
  }

  private data: { params: ParamEntry[] };
  private wrapper!: HTMLDivElement;
  private root: Root | null = null;
  private config: ToolConfig;

  constructor({
    data,
    config,
  }: {
    data: { params?: ParamEntry[] };
    config: ToolConfig;
  }) {
    this.data = { params: data?.params ?? [] };
    this.config = config;
  }

  render(): HTMLElement {
    this.wrapper = document.createElement("div");
    this.root = createRoot(this.wrapper);
    this.renderReact();
    return this.wrapper;
  }

  private renderReact() {
    this.root?.render(
      <SectionShell title="Query Parameters">
        <ParamsEditor
          params={this.data.params}
          onChange={(params) => {
            this.data.params = params;
            this.renderReact();
            this.config.onPatch({ queryParams: params });
          }}
          addLabel="Add query parameter"
        />
      </SectionShell>,
    );
  }

  save() {
    return { params: this.data.params };
  }

  destroy() {
    const root = this.root;
    this.root = null;
    setTimeout(() => root?.unmount(), 0);
  }
}

class RequestBodyBlock {
  static get toolbox() {
    return { title: "Request Body", icon: "<b>RB</b>" };
  }

  private data: { fields: Field[]; raw: string; description: string };
  private wrapper!: HTMLDivElement;
  private root: Root | null = null;
  private config: ToolConfig;

  constructor({
    data,
    config,
  }: {
    data: { fields?: Field[]; raw?: string; description?: string };
    config: ToolConfig;
  }) {
    this.data = {
      fields: data?.fields ?? [],
      raw: data?.raw ?? "",
      description: data?.description ?? "",
    };
    this.config = config;
  }

  render(): HTMLElement {
    this.wrapper = document.createElement("div");
    this.root = createRoot(this.wrapper);
    this.renderReact();
    return this.wrapper;
  }

  private renderReact() {
    this.root?.render(
      <SectionShell title="Request Body">
        <BodySection
          fields={this.data.fields}
          raw={this.data.raw}
          description={this.data.description}
          onFieldsChange={(fields) => {
            this.data.fields = fields;
            this.renderReact();
            this.config.onPatch({ requestBody: fields });
          }}
          onRawChange={(raw) => {
            this.data.raw = raw;
            this.renderReact();
            this.config.onPatch({ requestBodyRaw: raw });
          }}
          onDescriptionChange={(description) => {
            this.data.description = description;
            this.renderReact();
            this.config.onPatch({ requestBodyDescription: description });
          }}
          tabId="req"
        />
      </SectionShell>,
    );
  }

  save() {
    return this.data;
  }

  destroy() {
    const root = this.root;
    this.root = null;
    setTimeout(() => root?.unmount(), 0);
  }
}

class ResponseBlock {
  static get toolbox() {
    return { title: "Response", icon: "<b>R</b>" };
  }

  private data: { responses: ResponseDefinition[] };
  private wrapper!: HTMLDivElement;
  private root: Root | null = null;
  private config: ToolConfig;

  constructor({
    data,
    config,
  }: {
    data: { responses?: ResponseDefinition[] };
    config: ToolConfig;
  }) {
    this.data = { responses: data?.responses ?? [] };
    this.config = config;
  }

  render(): HTMLElement {
    this.wrapper = document.createElement("div");
    this.root = createRoot(this.wrapper);
    this.renderReact();
    return this.wrapper;
  }

  private renderReact() {
    this.root?.render(
      <SectionShell title="Response">
        <ResponseSection
          responses={this.data.responses}
          onChange={(responses) => {
            this.data.responses = responses;
            this.renderReact();
            this.config.onPatch({ responses });
          }}
        />
      </SectionShell>,
    );
  }

  save() {
    return { responses: this.data.responses };
  }

  destroy() {
    const root = this.root;
    this.root = null;
    setTimeout(() => root?.unmount(), 0);
  }
}

type Props = {
  routeId: string;
  data: RouteEditorData;
  sections: RouteSection[];
  onChange: (patch: RouteEditorPatch) => void;
};

export function RouteNotionEditor({
  routeId,
  data,
  sections,
  onChange,
}: Props) {
  const holderRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<EditorJS | null>(null);
  const latestDataRef = useRef<RouteEditorData>(data);
  const onChangeRef = useRef(onChange);
  const pathParamsBlockRef = useRef<PathParamsBlock | null>(null);
  const restoringRef = useRef(false);
  onChangeRef.current = onChange;
  latestDataRef.current = data;

  useEffect(() => {
    if (!holderRef.current) return;

    let destroyed = false;

    async function init() {
      const EditorJS = (await import("@editorjs/editorjs")).default;

      if (destroyed || !holderRef.current) return;

      if (editorRef.current) {
        await editorRef.current.destroy();
        editorRef.current = null;
      }

      const toolConfig: ToolConfig = {
        onPatch: (patch) => {
          latestDataRef.current = {
            ...latestDataRef.current,
            ...patch,
          };
          onChangeRef.current(patch);
        },
        sections,
        registerPathParamsBlock: (block) => {
          pathParamsBlockRef.current = block;
        },
      };

      const editor = new EditorJS({
        holder: holderRef.current,
        tools: {
          methodTitle: {
            class: MethodTitleBlock,
            inlineToolbar: false,
          },
          path: {
            class: PathBlock,
            inlineToolbar: false,
          },
          description: {
            class: DescriptionBlock,
            config: toolConfig,
            inlineToolbar: false,
          },
          sectionAssignment: {
            class: SectionAssignmentBlock,
            config: toolConfig,
            inlineToolbar: false,
          },
          headers: {
            class: HeadersBlock,
            config: toolConfig,
            inlineToolbar: false,
          },
          pathParams: {
            class: PathParamsBlock,
            config: toolConfig,
            inlineToolbar: false,
          },
          queryParams: {
            class: QueryParamsBlock,
            config: toolConfig,
            inlineToolbar: false,
          },
          requestBody: {
            class: RequestBodyBlock,
            config: toolConfig,
            inlineToolbar: false,
          },
          response: {
            class: ResponseBlock,
            config: toolConfig,
            inlineToolbar: false,
          },
        } as never,
        data: {
          blocks: buildEditorBlocks(latestDataRef.current),
        },
        onChange: async () => {
          if (!editorRef.current || restoringRef.current) return;

          try {
            const output = await editorRef.current.save();
            const normalized = normalizeEditorData(latestDataRef.current, output);
            const expectedBlocks = buildEditorBlocks(normalized);
            const needsRestore =
              output.blocks.length !== BLOCK_ORDER.length ||
              BLOCK_ORDER.some((type, index) => output.blocks[index]?.type !== type);

            latestDataRef.current = normalized;
            pathParamsBlockRef.current?.updateParams(normalized.pathParams);

            onChangeRef.current(normalized);

            if (needsRestore && editorRef.current) {
              restoringRef.current = true;
              await editorRef.current.blocks.render({ blocks: expectedBlocks });
              restoringRef.current = false;
            }
          } catch {
            // editor not ready yet
            restoringRef.current = false;
          }
        },
        inlineToolbar: false,
      });

      editorRef.current = editor;
    }

    init();

    return () => {
      destroyed = true;
      pathParamsBlockRef.current = null;
      editorRef.current?.destroy();
      editorRef.current = null;
    };
  }, [routeId, sections]);

  return (
    <div
      ref={holderRef}
      className="notion-editor-holder w-full [&_.codex-editor__redactor]:pb-0! [&_.ce-toolbar]:hidden [&_.ce-block__content]:max-w-none! [&_.ce-block]:px-0!"
    />
  );
}
