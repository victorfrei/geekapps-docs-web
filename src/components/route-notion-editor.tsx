"use client";

import { useEffect, useRef } from "react";
import type EditorJS from "@editorjs/editorjs";
import type { ApiMethod, OutputBlock, RouteSection } from "@/lib/mock-data";

// ─── Public types ──────────────────────────────────────────────────────────────

export type RouteEditorData = {
  method: ApiMethod;
  name: string;
  path: string;
  summary: string;
  sectionId?: string;
  docBlocks?: OutputBlock[];
};

export type RouteEditorPatch = Partial<RouteEditorData>;

// ─── Method styles ─────────────────────────────────────────────────────────────
const METHOD_STYLES: Record<
  ApiMethod,
  { color: string; bg: string; border: string }
> = {
  GET: { color: "#34d399", bg: "rgba(52,211,153,0.1)", border: "rgba(52,211,153,0.3)" },
  POST: { color: "#38bdf8", bg: "rgba(56,189,248,0.1)", border: "rgba(56,189,248,0.3)" },
  PUT: { color: "#fbbf24", bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.3)" },
  PATCH: { color: "#fbbf24", bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.3)" },
  DELETE: { color: "#fb7185", bg: "rgba(251,113,133,0.1)", border: "rgba(251,113,133,0.3)" },
};

const METHODS: ApiMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE"];

// ─── EndpointTitleBlock ────────────────────────────────────────────────────────
class EndpointTitleBlock {
  static get toolbox() {
    return { title: "Endpoint Title", icon: "⚡" };
  }

  private data: { method: ApiMethod; name: string };
  private wrapper!: HTMLDivElement;
  private dropdown!: HTMLDivElement;
  private pill!: HTMLButtonElement;
  private nameInput!: HTMLDivElement;
  private dropdownOpen = false;

  constructor({ data }: { data: { method?: ApiMethod; name?: string } }) {
    this.data = { method: data?.method ?? "GET", name: data?.name ?? "" };
  }

  render(): HTMLElement {
    this.wrapper = document.createElement("div");
    this.wrapper.style.cssText =
      "display:flex;align-items:center;gap:12px;position:relative;";

    this.pill = document.createElement("button");
    this.pill.type = "button";
    this.pill.addEventListener("click", () => this.toggleDropdown());
    this.updatePillStyle();

    this.dropdown = document.createElement("div");
    this.dropdown.style.cssText =
      "position:absolute;top:calc(100% + 6px);left:0;background:#1a1a1b;border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:4px;z-index:9999;display:none;flex-direction:column;gap:2px;min-width:110px;box-shadow:0 8px 24px rgba(0,0,0,0.5);";

    for (const method of METHODS) {
      const opt = document.createElement("button");
      opt.type = "button";
      const s = METHOD_STYLES[method];
      opt.style.cssText = `display:block;width:100%;text-align:left;padding:6px 10px;border-radius:6px;font-family:monospace;font-size:12px;font-weight:700;color:${s.color};background:transparent;border:none;cursor:pointer;`;
      opt.textContent = method;
      opt.addEventListener("mouseenter", () => { opt.style.background = s.bg; });
      opt.addEventListener("mouseleave", () => { opt.style.background = "transparent"; });
      opt.addEventListener("click", () => {
        this.data.method = method;
        this.updatePillStyle();
        this.closeDropdown();
      });
      this.dropdown.appendChild(opt);
    }

    this.nameInput = document.createElement("div");
    this.nameInput.contentEditable = "true";
    this.nameInput.textContent = this.data.name;
    this.nameInput.setAttribute("data-ph", "Nome do endpoint");
    this.nameInput.style.cssText =
      "flex:1;font-size:26px;font-weight:600;color:#fff;outline:none;background:transparent;line-height:1.2;";
    this.nameInput.addEventListener("input", () => {
      this.data.name = this.nameInput.textContent ?? "";
    });

    this.injectPlaceholderStyle();
    document.addEventListener("click", (e) => {
      if (this.dropdownOpen && !this.wrapper.contains(e.target as Node)) {
        this.closeDropdown();
      }
    });

    this.wrapper.appendChild(this.pill);
    this.wrapper.appendChild(this.dropdown);
    this.wrapper.appendChild(this.nameInput);
    return this.wrapper;
  }

  private updatePillStyle() {
    const s = METHOD_STYLES[this.data.method];
    this.pill.style.cssText = `font-family:monospace;font-size:12px;font-weight:700;color:${s.color};background:${s.bg};border:1px solid ${s.border};border-radius:6px;padding:4px 10px;cursor:pointer;white-space:nowrap;flex-shrink:0;`;
    this.pill.textContent = `${this.data.method} ▾`;
  }

  private toggleDropdown() { this.dropdownOpen ? this.closeDropdown() : this.openDropdown(); }
  private openDropdown() { this.dropdown.style.display = "flex"; this.dropdownOpen = true; }
  private closeDropdown() { this.dropdown.style.display = "none"; this.dropdownOpen = false; }

  private injectPlaceholderStyle() {
    if (document.head.querySelector("#ep-placeholder-style")) return;
    const style = document.createElement("style");
    style.id = "ep-placeholder-style";
    style.textContent = `[data-ph]:empty::before { content: attr(data-ph); color: rgba(255,255,255,0.18); pointer-events: none; }`;
    document.head.appendChild(style);
  }

  save() {
    return { method: this.data.method, name: this.nameInput.textContent?.trim() ?? "" };
  }
}

// ─── RoutePathBlock ────────────────────────────────────────────────────────────
class RoutePathBlock {
  static get toolbox() {
    return { title: "Route Path", icon: "🔗" };
  }

  private data: { path: string };
  private input!: HTMLInputElement;

  constructor({ data }: { data: { path?: string } }) {
    this.data = { path: data?.path ?? "" };
  }

  render(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "display:flex;align-items:center;gap:8px;";

    const prefix = document.createElement("span");
    prefix.textContent = "PATH";
    prefix.style.cssText =
      "font-family:monospace;font-size:10px;font-weight:600;color:rgba(255,255,255,0.2);letter-spacing:0.12em;white-space:nowrap;";

    this.input = document.createElement("input");
    this.input.type = "text";
    this.input.value = this.data.path;
    this.input.placeholder = "/v1/recurso/{id}";
    this.input.style.cssText =
      "flex:1;font-family:monospace;font-size:14px;color:rgba(255,255,255,0.65);background:transparent;border:none;outline:none;";
    this.input.addEventListener("input", () => { this.data.path = this.input.value; });

    if (!document.head.querySelector("#rp-placeholder-style")) {
      const style = document.createElement("style");
      style.id = "rp-placeholder-style";
      style.textContent = "input.route-path-input::placeholder { color: rgba(255,255,255,0.18); }";
      document.head.appendChild(style);
    }
    this.input.classList.add("route-path-input");

    wrapper.appendChild(prefix);
    wrapper.appendChild(this.input);
    return wrapper;
  }

  save() { return { path: this.input.value.trim() }; }
}

// ─── CalloutBlock ──────────────────────────────────────────────────────────────
// Useful callout boxes: info, warning, tip, danger
type CalloutType = "info" | "warning" | "tip" | "danger";

const CALLOUT_STYLES: Record<CalloutType, { icon: string; border: string; bg: string; label: string }> = {
  info:    { icon: "ℹ", border: "rgba(56,189,248,0.35)", bg: "rgba(56,189,248,0.07)", label: "Info" },
  tip:     { icon: "✦", border: "rgba(52,211,153,0.35)", bg: "rgba(52,211,153,0.07)", label: "Tip" },
  warning: { icon: "⚠", border: "rgba(251,191,36,0.4)", bg: "rgba(251,191,36,0.08)", label: "Warning" },
  danger:  { icon: "✕", border: "rgba(251,113,133,0.4)", bg: "rgba(251,113,133,0.08)", label: "Danger" },
};

const CALLOUT_TYPES: CalloutType[] = ["info", "tip", "warning", "danger"];

class CalloutBlock {
  static get toolbox() {
    return { title: "Callout", icon: "💡" };
  }

  static get enableLineBreaks() { return true; }

  private data: { type: CalloutType; text: string };
  private wrapper!: HTMLDivElement;
  private textarea!: HTMLTextAreaElement;
  private typeDropdown!: HTMLDivElement;
  private typeBtn!: HTMLButtonElement;
  private dropdownOpen = false;

  constructor({ data }: { data: { type?: CalloutType; text?: string } }) {
    this.data = { type: data?.type ?? "info", text: data?.text ?? "" };
  }

  render(): HTMLElement {
    this.injectStyles();

    this.wrapper = document.createElement("div");
    this.wrapper.style.cssText = "position:relative;";

    const box = document.createElement("div");
    box.className = "callout-box";
    this.applyBoxStyle(box);

    // Type selector button
    const header = document.createElement("div");
    header.style.cssText = "display:flex;align-items:center;gap:8px;margin-bottom:8px;position:relative;";

    this.typeBtn = document.createElement("button");
    this.typeBtn.type = "button";
    this.applyTypeBtnStyle();
    this.typeBtn.addEventListener("click", (e) => { e.stopPropagation(); this.toggleDropdown(box); });

    // Dropdown
    this.typeDropdown = document.createElement("div");
    this.typeDropdown.style.cssText =
      "position:absolute;top:calc(100% + 4px);left:0;background:#1a1a1b;border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:4px;z-index:9999;display:none;gap:2px;min-width:120px;box-shadow:0 8px 24px rgba(0,0,0,0.5);flex-direction:column;";

    for (const t of CALLOUT_TYPES) {
      const s = CALLOUT_STYLES[t];
      const opt = document.createElement("button");
      opt.type = "button";
      opt.style.cssText = `display:flex;align-items:center;gap:8px;width:100%;padding:6px 10px;border-radius:6px;font-size:12px;color:rgba(255,255,255,0.7);background:transparent;border:none;cursor:pointer;`;
      opt.innerHTML = `<span style="font-size:14px;">${s.icon}</span><span>${s.label}</span>`;
      opt.addEventListener("mouseenter", () => { opt.style.background = "rgba(255,255,255,0.06)"; });
      opt.addEventListener("mouseleave", () => { opt.style.background = "transparent"; });
      opt.addEventListener("click", () => {
        this.data.type = t;
        this.applyBoxStyle(box);
        this.applyTypeBtnStyle();
        this.closeDropdown();
      });
      this.typeDropdown.appendChild(opt);
    }

    document.addEventListener("click", () => { if (this.dropdownOpen) this.closeDropdown(); });

    header.appendChild(this.typeBtn);
    header.appendChild(this.typeDropdown);
    box.appendChild(header);

    // Text area
    this.textarea = document.createElement("textarea");
    this.textarea.value = this.data.text;
    this.textarea.placeholder = "Escreva o conteudo do callout...";
    this.textarea.className = "callout-textarea";
    this.textarea.style.cssText =
      "width:100%;resize:none;background:transparent;border:none;outline:none;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.75);font-family:inherit;overflow:hidden;";
    this.textarea.rows = 1;
    this.textarea.addEventListener("input", () => {
      this.data.text = this.textarea.value;
      this.autoResize();
    });
    setTimeout(() => this.autoResize(), 0);

    box.appendChild(this.textarea);
    this.wrapper.appendChild(box);
    return this.wrapper;
  }

  private autoResize() {
    this.textarea.style.height = "auto";
    this.textarea.style.height = `${this.textarea.scrollHeight}px`;
  }

  private applyBoxStyle(box: HTMLDivElement) {
    const s = CALLOUT_STYLES[this.data.type];
    box.style.cssText = `border-left:3px solid ${s.border};background:${s.bg};border-radius:0 8px 8px 0;padding:12px 16px;`;
  }

  private applyTypeBtnStyle() {
    const s = CALLOUT_STYLES[this.data.type];
    this.typeBtn.style.cssText = `display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:rgba(255,255,255,0.4);background:rgba(255,255,255,0.06);border:none;border-radius:4px;padding:3px 8px;cursor:pointer;letter-spacing:0.06em;`;
    this.typeBtn.innerHTML = `<span>${s.icon}</span><span>${s.label.toUpperCase()}</span><span style="font-size:9px;opacity:0.5">▾</span>`;
  }

  private toggleDropdown(box: HTMLDivElement) {
    this.dropdownOpen ? this.closeDropdown() : this.openDropdown(box);
  }

  private openDropdown(box: HTMLDivElement) {
    // Position relative to box
    this.typeDropdown.style.display = "flex";
    this.dropdownOpen = true;
    void box;
  }

  private closeDropdown() {
    this.typeDropdown.style.display = "none";
    this.dropdownOpen = false;
  }

  private injectStyles() {
    if (document.head.querySelector("#callout-styles")) return;
    const style = document.createElement("style");
    style.id = "callout-styles";
    style.textContent = `
      textarea.callout-textarea::placeholder { color: rgba(255,255,255,0.2); }
    `;
    document.head.appendChild(style);
  }

  save() { return { type: this.data.type, text: this.textarea?.value ?? this.data.text }; }
}

// ─── Build initial blocks ──────────────────────────────────────────────────────
function buildInitialBlocks(data: RouteEditorData): OutputBlock[] {
  if (data.docBlocks && data.docBlocks.length > 0) return data.docBlocks;

  const blocks: OutputBlock[] = [
    { type: "endpointTitle", data: { method: data.method, name: data.name } },
    { type: "routePath", data: { path: data.path } },
  ];

  if (data.summary) {
    blocks.push({ type: "paragraph", data: { text: data.summary } });
  }

  return blocks;
}

// ─── Extract structured fields from blocks ────────────────────────────────────
function extractFromBlocks(blocks: OutputBlock[], current: RouteEditorData): RouteEditorPatch {
  const patch: RouteEditorPatch = {};
  for (const block of blocks) {
    if (block.type === "endpointTitle") {
      if (block.data.method) patch.method = block.data.method;
      if (block.data.name !== undefined) patch.name = block.data.name;
    } else if (block.type === "routePath") {
      patch.path = block.data.path ?? current.path;
    }
  }
  return patch;
}

// ─── React component ───────────────────────────────────────────────────────────
type Props = {
  routeId: string;
  data: RouteEditorData;
  sections: RouteSection[];
  onChange: (patch: RouteEditorPatch) => void;
};

export function RouteNotionEditor({ routeId, data, onChange }: Props) {
  const holderRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<EditorJS | null>(null);
  const latestDataRef = useRef<RouteEditorData>(data);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  latestDataRef.current = data;

  useEffect(() => {
    if (!holderRef.current) return;
    let destroyed = false;

    async function init() {
      const [
        EditorJS,
        Header,
        List,
        Code,
        Quote,
        Delimiter,
        InlineCode,
        Marker,
        Table,
        Warning,
        Checklist,
      ] = await Promise.all([
        import("@editorjs/editorjs").then((m) => m.default),
        import("@editorjs/header").then((m) => m.default),
        import("@editorjs/list").then((m) => m.default),
        import("@editorjs/code").then((m) => m.default),
        import("@editorjs/quote").then((m) => m.default),
        import("@editorjs/delimiter").then((m) => m.default),
        import("@editorjs/inline-code").then((m) => m.default),
        import("@editorjs/marker").then((m) => m.default),
        import("@editorjs/table").then((m) => m.default),
        import("@editorjs/warning").then((m) => m.default),
        import("@editorjs/checklist").then((m) => m.default),
      ]);

      if (destroyed || !holderRef.current) return;

      if (editorRef.current) {
        await editorRef.current.destroy();
        editorRef.current = null;
      }

      const editor = new EditorJS({
        holder: holderRef.current,
        placeholder: "Comece a escrever, ou pressione / para inserir um bloco...",
        tools: {
          // ── Text & structure ─────────────────────────────────────────────
          header: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: Header as any,
            inlineToolbar: ["marker", "inlineCode"],
            config: { levels: [1, 2, 3, 4], defaultLevel: 2 },
          },
          list: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: List as any,
            inlineToolbar: true,
            config: { defaultStyle: "unordered" },
          },
          checklist: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: Checklist as any,
            inlineToolbar: true,
          },
          quote: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: Quote as any,
            inlineToolbar: true,
          },
          delimiter: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: Delimiter as any,
          },
          // ── Code & data ──────────────────────────────────────────────────
          code: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: Code as any,
          },
          table: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: Table as any,
            inlineToolbar: true,
            config: { rows: 2, cols: 3, withHeadings: true },
          },
          // ── Callouts & alerts ────────────────────────────────────────────
          callout: {
            class: CalloutBlock,
            inlineToolbar: false,
          },
          warning: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: Warning as any,
            inlineToolbar: true,
            config: { titlePlaceholder: "Titulo", messagePlaceholder: "Mensagem" },
          },
          // ── Inline tools ─────────────────────────────────────────────────
          inlineCode: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: InlineCode as any,
            shortcut: "CMD+SHIFT+M",
          },
          marker: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: Marker as any,
            shortcut: "CMD+SHIFT+H",
          },
          // ── API-specific blocks ──────────────────────────────────────────
          endpointTitle: { class: EndpointTitleBlock, inlineToolbar: false },
          routePath: { class: RoutePathBlock, inlineToolbar: false },
        } as never,
        data: { blocks: buildInitialBlocks(latestDataRef.current) },
        onChange: async () => {
          if (!editorRef.current) return;
          try {
            const output = await editorRef.current.save();
            const patch = extractFromBlocks(output.blocks, latestDataRef.current);
            latestDataRef.current = { ...latestDataRef.current, ...patch, docBlocks: output.blocks };
            onChangeRef.current({ ...patch, docBlocks: output.blocks });
          } catch {
            // editor not ready
          }
        },
        inlineToolbar: ["marker", "inlineCode"],
      });

      editorRef.current = editor;
    }

    init();

    return () => {
      destroyed = true;
      editorRef.current?.destroy();
      editorRef.current = null;
    };
  }, [routeId]);

  return (
    <div
      ref={holderRef}
      className="notion-editor-holder w-full [&_.ce-block__content]:max-w-none! [&_.ce-block]:px-0! [&_.codex-editor__redactor]:pb-20!"
    />
  );
}
