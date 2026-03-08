"use client";

import { useEffect, useRef } from "react";
import type EditorJS from "@editorjs/editorjs";
import type { ApiMethod } from "@/lib/mock-data";

// ─── Types ───────────────────────────────────────────────────────────────────

export type NotionEditorData = {
  method: ApiMethod;
  name: string;
  path: string;
  summary: string;
};

// ─── Method colors (vanilla CSS — no Tailwind inside Editor.js DOM) ──────────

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

// ─── MethodTitleBlock ─────────────────────────────────────────────────────────

class MethodTitleBlock {
  private data: { method: ApiMethod; name: string };
  private wrapper!: HTMLElement;
  private dropdown!: HTMLElement;
  private pill!: HTMLElement;
  private nameInput!: HTMLElement;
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

  static get toolbox() {
    return { title: "Method + Title", icon: "<svg/>" };
  }

  static get enableLineBreaks() {
    return false;
  }

  render(): HTMLElement {
    this.wrapper = document.createElement("div");
    this.wrapper.style.cssText =
      "display:flex;align-items:center;gap:12px;margin-bottom:4px;position:relative;";

    // Pill button
    this.pill = document.createElement("button");
    this.pill.type = "button";
    this.updatePillStyle();
    this.pill.addEventListener("click", () => this.toggleDropdown());

    // Dropdown
    this.dropdown = document.createElement("div");
    this.dropdown.style.cssText =
      "position:absolute;top:calc(100% + 4px);left:0;background:#1a1a1b;border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:4px;z-index:100;display:none;flex-direction:column;gap:2px;min-width:100px;box-shadow:0 8px 24px rgba(0,0,0,0.4);";

    for (const m of METHODS) {
      const opt = document.createElement("button");
      opt.type = "button";
      const s = METHOD_STYLES[m];
      opt.style.cssText = `display:block;width:100%;text-align:left;padding:6px 10px;border-radius:6px;font-family:monospace;font-size:12px;font-weight:700;color:${s.color};background:transparent;border:none;cursor:pointer;`;
      opt.textContent = m;
      opt.addEventListener("mouseenter", () => {
        opt.style.background = s.bg;
      });
      opt.addEventListener("mouseleave", () => {
        opt.style.background = "transparent";
      });
      opt.addEventListener("click", () => {
        this.data.method = m;
        this.updatePillStyle();
        this.closeDropdown();
      });
      this.dropdown.appendChild(opt);
    }

    // Name input (contentEditable)
    this.nameInput = document.createElement("div");
    this.nameInput.contentEditable = "true";
    this.nameInput.textContent = this.data.name;
    this.nameInput.setAttribute("data-placeholder", "Nome do endpoint");
    this.nameInput.style.cssText =
      "flex:1;font-size:26px;font-weight:600;color:#fff;outline:none;background:transparent;border:none;line-height:1.2;";
    this.nameInput.addEventListener("input", () => {
      this.data.name = this.nameInput.textContent ?? "";
    });

    // Placeholder via CSS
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

    // Close dropdown on outside click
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
    this.pill.style.cssText = `font-family:monospace;font-size:12px;font-weight:700;color:${s.color};background:${s.bg};border:1px solid ${s.border};border-radius:6px;padding:4px 10px;cursor:pointer;white-space:nowrap;`;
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

// ─── PathBlock ────────────────────────────────────────────────────────────────

class PathBlock {
  private data: { path: string };
  private input!: HTMLInputElement;

  constructor({ data }: { data: { path?: string } }) {
    this.data = { path: data?.path ?? "" };
  }

  static get toolbox() {
    return { title: "Path", icon: "<svg/>" };
  }

  render(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "display:flex;align-items:center;gap:8px;margin-bottom:4px;";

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

    // Placeholder color
    const style = document.createElement("style");
    style.textContent = `input.notion-path::placeholder { color: rgba(255,255,255,0.18); }`;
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

// ─── DescriptionBlock ─────────────────────────────────────────────────────────

class DescriptionBlock {
  private data: { text: string };
  private textarea!: HTMLTextAreaElement;

  constructor({ data }: { data: { text?: string } }) {
    this.data = { text: data?.text ?? "" };
  }

  static get toolbox() {
    return { title: "Description", icon: "<svg/>" };
  }

  static get enableLineBreaks() {
    return true;
  }

  render(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "margin-bottom:4px;";

    this.textarea = document.createElement("textarea");
    this.textarea.value = this.data.text;
    this.textarea.placeholder = "Adicione uma descrição...";
    this.textarea.rows = 2;
    this.textarea.style.cssText =
      "width:100%;resize:none;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.5);background:transparent;border:none;outline:none;font-family:inherit;overflow:hidden;";

    // Auto-resize
    const autoResize = () => {
      this.textarea.style.height = "auto";
      this.textarea.style.height = `${this.textarea.scrollHeight}px`;
    };

    this.textarea.addEventListener("input", () => {
      this.data.text = this.textarea.value;
      autoResize();
    });

    setTimeout(autoResize, 0);

    // Placeholder color
    const style = document.createElement("style");
    style.textContent = `textarea.notion-desc::placeholder { color: rgba(255,255,255,0.18); }`;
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

// ─── RouteNotionEditor component ──────────────────────────────────────────────

type Props = {
  routeId: string;
  initialData: NotionEditorData;
  onChange: (data: NotionEditorData) => void;
};

export function RouteNotionEditor({ routeId, initialData, onChange }: Props) {
  const holderRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<EditorJS | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!holderRef.current) return;

    let destroyed = false;

    async function init() {
      const EditorJS = (await import("@editorjs/editorjs")).default;

      if (destroyed || !holderRef.current) return;

      // Destroy previous instance if any
      if (editorRef.current) {
        await editorRef.current.destroy();
        editorRef.current = null;
      }

      const editor = new EditorJS({
        holder: holderRef.current,
        tools: {
          methodTitle: {
            class: MethodTitleBlock as unknown as new (...args: unknown[]) => unknown,
            inlineToolbar: false,
          },
          path: {
            class: PathBlock as unknown as new (...args: unknown[]) => unknown,
            inlineToolbar: false,
          },
          description: {
            class: DescriptionBlock as unknown as new (...args: unknown[]) => unknown,
            inlineToolbar: false,
          },
        },
        data: {
          blocks: [
            {
              type: "methodTitle",
              data: { method: initialData.method, name: initialData.name },
            },
            {
              type: "path",
              data: { path: initialData.path },
            },
            {
              type: "description",
              data: { text: initialData.summary },
            },
          ],
        },
        onChange: async () => {
          if (!editorRef.current) return;
          try {
            const output = await editorRef.current.save();
            const methodTitleBlock = output.blocks.find(
              (b) => b.type === "methodTitle",
            );
            const pathBlock = output.blocks.find((b) => b.type === "path");
            const descBlock = output.blocks.find(
              (b) => b.type === "description",
            );

            onChangeRef.current({
              method: (methodTitleBlock?.data as { method: ApiMethod })?.method ?? "GET",
              name: (methodTitleBlock?.data as { name: string })?.name ?? "",
              path: (pathBlock?.data as { path: string })?.path ?? "",
              summary: (descBlock?.data as { text: string })?.text ?? "",
            });
          } catch {
            // editor not ready yet
          }
        },
        // Hide the plus button and drag handles
        inlineToolbar: false,
      });

      editorRef.current = editor;
    }

    init();

    return () => {
      destroyed = true;
      editorRef.current?.destroy().catch(() => {});
      editorRef.current = null;
    };
    // Re-init when routeId changes (different route selected)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeId]);

  return (
    <div
      ref={holderRef}
      className="notion-editor-holder w-full [&_.codex-editor\_\_redactor]:!pb-0 [&_.ce-toolbar]:hidden [&_.ce-block\_\_content]:!max-w-none [&_.ce-block]:!px-0"
    />
  );
}
