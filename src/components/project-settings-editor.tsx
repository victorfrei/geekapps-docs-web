"use client";

import { useEffect, useRef } from "react";
import type EditorJS from "@editorjs/editorjs";

export type ProjectSettingsData = {
  name: string;
  baseUrl: string;
  environment: "Sandbox" | "Production";
  description: string;
  // free-form doc blocks
  // biome-ignore lint/suspicious/noExplicitAny: editor.js block data is dynamic
  docBlocks?: { id?: string; type: string; data: any }[];
};

type ProjectSettingsPatch = Partial<ProjectSettingsData>;

// ─── ProjectNameBlock ──────────────────────────────────────────────────────────
class ProjectNameBlock {
  static get toolbox() {
    return { title: "Nome do Projeto", icon: "<b>N</b>" };
  }

  private data: { name: string };
  private input!: HTMLInputElement;

  constructor({ data }: { data: { name?: string } }) {
    this.data = { name: data?.name ?? "" };
  }

  render(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "margin-bottom:4px;";

    const label = document.createElement("label");
    label.textContent = "NOME";
    label.style.cssText =
      "display:block;font-family:monospace;font-size:10px;font-weight:600;color:rgba(255,255,255,0.2);letter-spacing:0.18em;margin-bottom:8px;";

    this.input = document.createElement("input");
    this.input.type = "text";
    this.input.value = this.data.name;
    this.input.placeholder = "Nome do projeto";
    this.input.style.cssText =
      "width:100%;border-radius:14px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.04);padding:12px 16px;font-size:15px;color:#fff;outline:none;transition:border-color 0.15s;box-sizing:border-box;";
    this.input.addEventListener("input", () => {
      this.data.name = this.input.value;
    });
    this.input.addEventListener("focus", () => {
      this.input.style.borderColor = "rgba(255,255,255,0.18)";
    });
    this.input.addEventListener("blur", () => {
      this.input.style.borderColor = "rgba(255,255,255,0.08)";
    });

    const style = document.createElement("style");
    style.textContent =
      "input.proj-input::placeholder { color: rgba(255,255,255,0.18); }";
    this.input.classList.add("proj-input");
    if (!document.head.querySelector("#proj-input-style")) {
      style.id = "proj-input-style";
      document.head.appendChild(style);
    }

    wrapper.appendChild(label);
    wrapper.appendChild(this.input);
    return wrapper;
  }

  save() {
    return { name: this.input.value };
  }
}

// ─── BaseUrlBlock ──────────────────────────────────────────────────────────────
class BaseUrlBlock {
  static get toolbox() {
    return { title: "Base URL", icon: "<b>U</b>" };
  }

  private data: { baseUrl: string };
  private input!: HTMLInputElement;

  constructor({ data }: { data: { baseUrl?: string } }) {
    this.data = { baseUrl: data?.baseUrl ?? "" };
  }

  render(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "margin-bottom:4px;";

    const label = document.createElement("label");
    label.textContent = "BASE URL";
    label.style.cssText =
      "display:block;font-family:monospace;font-size:10px;font-weight:600;color:rgba(255,255,255,0.2);letter-spacing:0.18em;margin-bottom:8px;";

    this.input = document.createElement("input");
    this.input.type = "text";
    this.input.value = this.data.baseUrl;
    this.input.placeholder = "https://api.exemplo.com";
    this.input.style.cssText =
      "width:100%;border-radius:14px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.04);padding:12px 16px;font-family:monospace;font-size:14px;color:#fff;outline:none;transition:border-color 0.15s;box-sizing:border-box;";
    this.input.addEventListener("input", () => {
      this.data.baseUrl = this.input.value;
    });
    this.input.addEventListener("focus", () => {
      this.input.style.borderColor = "rgba(255,255,255,0.18)";
    });
    this.input.addEventListener("blur", () => {
      this.input.style.borderColor = "rgba(255,255,255,0.08)";
    });

    this.input.classList.add("proj-input");

    wrapper.appendChild(label);
    wrapper.appendChild(this.input);
    return wrapper;
  }

  save() {
    return { baseUrl: this.input.value };
  }
}

// ─── EnvironmentBlock ──────────────────────────────────────────────────────────
class EnvironmentBlock {
  static get toolbox() {
    return { title: "Ambiente", icon: "<b>E</b>" };
  }

  private data: { environment: "Sandbox" | "Production" };
  private sandboxBtn!: HTMLButtonElement;
  private productionBtn!: HTMLButtonElement;

  constructor({ data }: { data: { environment?: "Sandbox" | "Production" } }) {
    this.data = { environment: data?.environment ?? "Sandbox" };
  }

  render(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.style.cssText = "margin-bottom:4px;";

    const label = document.createElement("label");
    label.textContent = "AMBIENTE";
    label.style.cssText =
      "display:block;font-family:monospace;font-size:10px;font-weight:600;color:rgba(255,255,255,0.2);letter-spacing:0.18em;margin-bottom:10px;";

    const btnGroup = document.createElement("div");
    btnGroup.style.cssText = "display:flex;gap:10px;";

    this.sandboxBtn = this.createOptionBtn(
      "Sandbox",
      "rgba(251,191,36,0.3)",
      "rgba(251,191,36,0.15)",
      "#fbbf24",
    );
    this.productionBtn = this.createOptionBtn(
      "Production",
      "rgba(52,211,153,0.3)",
      "rgba(52,211,153,0.15)",
      "#34d399",
    );

    this.sandboxBtn.addEventListener("click", () => {
      this.data.environment = "Sandbox";
      this.updateStyles();
    });
    this.productionBtn.addEventListener("click", () => {
      this.data.environment = "Production";
      this.updateStyles();
    });

    this.updateStyles();

    btnGroup.appendChild(this.sandboxBtn);
    btnGroup.appendChild(this.productionBtn);
    wrapper.appendChild(label);
    wrapper.appendChild(btnGroup);
    return wrapper;
  }

  private createOptionBtn(
    text: string,
    activeBorder: string,
    activeBg: string,
    activeColor: string,
  ): HTMLButtonElement {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = text;
    btn.dataset.activeBorder = activeBorder;
    btn.dataset.activeBg = activeBg;
    btn.dataset.activeColor = activeColor;
    btn.style.cssText =
      "border-radius:999px;border:1px solid rgba(255,255,255,0.08);padding:8px 16px;font-size:12px;font-weight:500;cursor:pointer;transition:all 0.15s;color:rgba(255,255,255,0.4);background:transparent;";
    return btn;
  }

  private updateStyles() {
    for (const btn of [this.sandboxBtn, this.productionBtn]) {
      const isActive = btn.textContent === this.data.environment;
      if (isActive) {
        btn.style.borderColor = btn.dataset.activeBorder ?? "";
        btn.style.background = btn.dataset.activeBg ?? "";
        btn.style.color = btn.dataset.activeColor ?? "";
      } else {
        btn.style.borderColor = "rgba(255,255,255,0.08)";
        btn.style.background = "transparent";
        btn.style.color = "rgba(255,255,255,0.4)";
      }
    }
  }

  save() {
    return { environment: this.data.environment };
  }
}

// ─── Block order & helpers ─────────────────────────────────────────────────────
const DEFAULT_BLOCKS_ORDER = ["projectName", "baseUrl", "environment"] as const;

function buildDefaultBlocks(data: ProjectSettingsData) {
  return [
    { type: "projectName", data: { name: data.name } },
    { type: "baseUrl", data: { baseUrl: data.baseUrl } },
    { type: "environment", data: { environment: data.environment } },
    ...(data.description
      ? [{ type: "paragraph", data: { text: data.description } }]
      : []),
  ];
}

function extractSettingsData(
  // biome-ignore lint/suspicious/noExplicitAny: editor.js block data is dynamic
  blocks: { type: string; data: any }[],
  current: ProjectSettingsData,
): ProjectSettingsPatch {
  const patch: ProjectSettingsPatch = {};

  for (const block of blocks) {
    switch (block.type) {
      case "projectName":
        if (block.data.name !== undefined) patch.name = block.data.name;
        break;
      case "baseUrl":
        if (block.data.baseUrl !== undefined) patch.baseUrl = block.data.baseUrl;
        break;
      case "environment":
        if (block.data.environment !== undefined)
          patch.environment = block.data.environment;
        break;
      case "paragraph":
        // First paragraph after headers acts as description if no dedicated block
        if (patch.description === undefined && !current.description) {
          patch.description = block.data.text ?? "";
        }
        break;
    }
  }

  return patch;
}

// ─── React component ───────────────────────────────────────────────────────────
type Props = {
  data: ProjectSettingsData;
  onChange: (patch: ProjectSettingsPatch) => void;
};

export function ProjectSettingsEditor({ data, onChange }: Props) {
  const holderRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<EditorJS | null>(null);
  const latestDataRef = useRef<ProjectSettingsData>(data);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  latestDataRef.current = data;

  useEffect(() => {
    if (!holderRef.current) return;
    let destroyed = false;

    async function init() {
      const [EditorJS, Header, List, Code, Quote, Delimiter, InlineCode, Marker] =
        await Promise.all([
          import("@editorjs/editorjs").then((m) => m.default),
          import("@editorjs/header").then((m) => m.default),
          import("@editorjs/list").then((m) => m.default),
          import("@editorjs/code").then((m) => m.default),
          import("@editorjs/quote").then((m) => m.default),
          import("@editorjs/delimiter").then((m) => m.default),
          import("@editorjs/inline-code").then((m) => m.default),
          import("@editorjs/marker").then((m) => m.default),
        ]);

      if (destroyed || !holderRef.current) return;

      if (editorRef.current) {
        await editorRef.current.destroy();
        editorRef.current = null;
      }

      const initialBlocks =
        latestDataRef.current.docBlocks &&
        latestDataRef.current.docBlocks.length > 0
          ? latestDataRef.current.docBlocks
          : buildDefaultBlocks(latestDataRef.current);

      const editor = new EditorJS({
        holder: holderRef.current,
        placeholder:
          "Comece a escrever ou pressione / para inserir um bloco...",
        tools: {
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
          },
          code: {
            // biome-ignore lint/suspicious/noExplicitAny: editorjs plugin
            class: Code as any,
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
          projectName: { class: ProjectNameBlock, inlineToolbar: false },
          baseUrl: { class: BaseUrlBlock, inlineToolbar: false },
          environment: { class: EnvironmentBlock, inlineToolbar: false },
        } as never,
        data: { blocks: initialBlocks },
        onChange: async () => {
          if (!editorRef.current) return;
          try {
            const output = await editorRef.current.save();
            const patch = extractSettingsData(output.blocks, latestDataRef.current);
            latestDataRef.current = {
              ...latestDataRef.current,
              ...patch,
              docBlocks: output.blocks,
            };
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
  }, []);

  return (
    <div
      ref={holderRef}
      className="settings-editor-holder w-full [&_.ce-block__content]:max-w-none! [&_.ce-block]:px-0! [&_.codex-editor__redactor]:pb-20!"
    />
  );
}
