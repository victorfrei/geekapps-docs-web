"use client";

import { Extension } from "@tiptap/core";
import Suggestion from "@tiptap/suggestion";
import type { SuggestionOptions } from "@tiptap/suggestion";
import type { Editor, Range } from "@tiptap/core";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { createPortal } from "react-dom";

// ─── Command definitions ──────────────────────────────────────────────────────

type SlashCommand = {
  title: string;
  description: string;
  icon: string;
  command: (editor: Editor, range: Range, activeRouteId: string | null) => void;
};

export const SLASH_COMMANDS: SlashCommand[] = [
  {
    title: "Endpoint",
    description: "Bloco de rota HTTP",
    icon: "⚡",
    command: (editor, range, routeId) => {
      editor.chain().focus().deleteRange(range).insertContent({
        type: "endpointBlock",
        attrs: { routeId: routeId ?? "", method: "GET", path: "", summary: "" },
      }).run();
    },
  },
  {
    title: "Headers",
    description: "Tabela de cabeçalhos",
    icon: "🗂",
    command: (editor, range, routeId) => {
      editor.chain().focus().deleteRange(range).insertContent({
        type: "apiTableBlock",
        attrs: { routeId: routeId ?? "", tableType: "headers", rowsJson: "[]" },
      }).run();
    },
  },
  {
    title: "Query Params",
    description: "Parâmetros de query",
    icon: "❓",
    command: (editor, range, routeId) => {
      editor.chain().focus().deleteRange(range).insertContent({
        type: "apiTableBlock",
        attrs: { routeId: routeId ?? "", tableType: "queryParams", rowsJson: "[]" },
      }).run();
    },
  },
  {
    title: "Path Params",
    description: "Parâmetros de path",
    icon: "📍",
    command: (editor, range, routeId) => {
      editor.chain().focus().deleteRange(range).insertContent({
        type: "apiTableBlock",
        attrs: { routeId: routeId ?? "", tableType: "pathParams", rowsJson: "[]" },
      }).run();
    },
  },
  {
    title: "Response",
    description: "Bloco de resposta",
    icon: "📤",
    command: (editor, range, routeId) => {
      editor.chain().focus().deleteRange(range).insertContent({
        type: "responseBlock",
        attrs: { routeId: routeId ?? "", statusCode: 200, description: "", bodyRaw: "" },
      }).run();
    },
  },
  {
    title: "Tabela",
    description: "Tabela genérica",
    icon: "⬛",
    command: (editor, range) => {
      editor.chain().focus().deleteRange(range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    },
  },
  {
    title: "Código",
    description: "Bloco de código",
    icon: "{ }",
    command: (editor, range) => {
      editor.chain().focus().deleteRange(range).setCodeBlock().run();
    },
  },
  {
    title: "Checklist",
    description: "Lista de tarefas",
    icon: "✓",
    command: (editor, range) => {
      editor.chain().focus().deleteRange(range).toggleTaskList().run();
    },
  },
  {
    title: "Título 1",
    description: "Cabeçalho grande",
    icon: "H1",
    command: (editor, range) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run();
    },
  },
  {
    title: "Título 2",
    description: "Cabeçalho médio",
    icon: "H2",
    command: (editor, range) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run();
    },
  },
  {
    title: "Citação",
    description: "Bloco de citação",
    icon: "❝",
    command: (editor, range) => {
      editor.chain().focus().deleteRange(range).setBlockquote().run();
    },
  },
  {
    title: "Separador",
    description: "Linha horizontal",
    icon: "—",
    command: (editor, range) => {
      editor.chain().focus().deleteRange(range).setHorizontalRule().run();
    },
  },
];

// ─── Popup list component ─────────────────────────────────────────────────────

export type SlashCommandListHandle = {
  onKeyDown: (event: KeyboardEvent) => boolean;
};

type SlashCommandListProps = {
  items: SlashCommand[];
  command: (item: SlashCommand) => void;
};

export const SlashCommandList = forwardRef<SlashCommandListHandle, SlashCommandListProps>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => setSelectedIndex(0), [items]);

    useImperativeHandle(ref, () => ({
      onKeyDown({ key }: KeyboardEvent) {
        if (key === "ArrowUp") {
          setSelectedIndex((i) => (i - 1 + items.length) % items.length);
          return true;
        }
        if (key === "ArrowDown") {
          setSelectedIndex((i) => (i + 1) % items.length);
          return true;
        }
        if (key === "Enter" || key === "Tab") {
          const item = items[selectedIndex];
          if (item) command(item);
          return true;
        }
        return false;
      },
    }));

    if (!items.length) return null;

    return (
      <div style={{
        background: "#111113",
        border: "1px solid rgba(255,255,255,0.09)",
        borderRadius: 10,
        boxShadow: "0 12px 40px rgba(0,0,0,0.65)",
        padding: 4,
        minWidth: 220,
        maxHeight: 320,
        overflowY: "auto",
        fontFamily: "inherit",
      }}>
        {items.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            onClick={() => command(item)}
            onMouseEnter={() => setSelectedIndex(idx)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              width: "100%",
              padding: "7px 10px",
              borderRadius: 6,
              textAlign: "left",
              background: idx === selectedIndex ? "rgba(255,255,255,0.07)" : "transparent",
              border: "none",
              cursor: "pointer",
              transition: "background 0.1s",
            }}
          >
            <span style={{
              fontSize: 14,
              width: 24,
              textAlign: "center",
              flexShrink: 0,
              color: "rgba(255,255,255,0.50)",
            }}>{item.icon}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.80)", fontWeight: 500 }}>
                {item.title}
              </span>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.30)" }}>
                {item.description}
              </span>
            </span>
          </button>
        ))}
      </div>
    );
  },
);

SlashCommandList.displayName = "SlashCommandList";

// ─── Extension factory ────────────────────────────────────────────────────────

export function createSlashCommandExtension(getActiveRouteId: () => string | null) {
  return Extension.create({
    name: "slashCommand",

    addProseMirrorPlugins() {
      return [
        Suggestion({
          editor: this.editor,
          char: "/",
          startOfLine: false,
          command: ({ editor, range, props }) => {
            const item = props as SlashCommand;
            item.command(editor as Editor, range, getActiveRouteId());
          },
          items: ({ query }: { query: string }) => {
            const q = query.toLowerCase();
            return SLASH_COMMANDS.filter(
              (item) =>
                item.title.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q),
            );
          },
          render: () => {
            let container: HTMLDivElement | null = null;
            let reactRoot: import("react-dom/client").Root | null = null;
            let refHandle: SlashCommandListHandle | null = null;

            // Mutable ref so the popup can always call the latest execute fn
            let executeItem: ((item: SlashCommand) => void) | null = null;

            function renderPopup(items: SlashCommand[], rect: DOMRect) {
              const { createRoot } = require("react-dom/client");
              const { createElement } = require("react");

              if (!container) return;
              if (!reactRoot) reactRoot = createRoot(container);
              const root = reactRoot!;

              const popupStyle: React.CSSProperties = {
                position: "fixed",
                top: rect.bottom + 4,
                left: rect.left,
                pointerEvents: "auto",
              };

              root.render(
                createElement(
                  "div",
                  { style: popupStyle },
                  createElement(SlashCommandList, {
                    ref: (handle: SlashCommandListHandle | null) => { refHandle = handle; },
                    items,
                    command: (item: SlashCommand) => {
                      executeItem?.(item);
                    },
                  }),
                ),
              );
            }

            return {
              onStart(props) {
                container = document.createElement("div");
                container.style.cssText = "position:fixed;z-index:9999;pointer-events:none;";
                document.body.appendChild(container);

                executeItem = (item: SlashCommand) => {
                  item.command(props.editor as Editor, props.range, getActiveRouteId());
                };

                const rect = props.clientRect?.();
                if (rect) renderPopup(props.items as SlashCommand[], rect);
              },

              onUpdate(props) {
                if (!container) return;

                executeItem = (item: SlashCommand) => {
                  item.command(props.editor as Editor, props.range, getActiveRouteId());
                };

                const rect = props.clientRect?.();
                if (rect) renderPopup(props.items as SlashCommand[], rect);
              },

              onKeyDown({ event }) {
                if (event.key === "Escape") {
                  reactRoot?.unmount();
                  reactRoot = null;
                  return true;
                }
                return refHandle?.onKeyDown(event) ?? false;
              },

              onExit() {
                reactRoot?.unmount();
                reactRoot = null;
                container?.remove();
                container = null;
              },
            };
          },
        } as SuggestionOptions),
      ];
    },
  });
}
