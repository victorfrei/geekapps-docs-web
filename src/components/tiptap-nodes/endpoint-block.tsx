"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";

// ─── Method colors ────────────────────────────────────────────────────────────

const METHOD_STYLES: Record<string, { color: string; bg: string; border: string }> = {
  GET: { color: "#34d399", bg: "rgba(52,211,153,0.12)", border: "rgba(52,211,153,0.25)" },
  POST: { color: "#38bdf8", bg: "rgba(56,189,248,0.12)", border: "rgba(56,189,248,0.25)" },
  PUT: { color: "#fbbf24", bg: "rgba(251,191,36,0.12)", border: "rgba(251,191,36,0.25)" },
  PATCH: { color: "#fbbf24", bg: "rgba(251,191,36,0.12)", border: "rgba(251,191,36,0.25)" },
  DELETE: { color: "#fb7185", bg: "rgba(251,113,133,0.12)", border: "rgba(251,113,133,0.25)" },
};

// ─── Node View ────────────────────────────────────────────────────────────────

function EndpointBlockView({ node, updateAttributes, editor }: NodeViewProps) {
  const { method, path, summary } = node.attrs as {
    method: string;
    path: string;
    summary: string;
    routeId: string;
  };

  const style = METHOD_STYLES[method] ?? METHOD_STYLES.GET;
  const isEditable = editor.isEditable;

  return (
    <NodeViewWrapper className="endpoint-block my-4" contentEditable={false}>
      <div
        className="rounded-xl overflow-hidden"
        style={{ border: `1px solid ${style.border}` }}
      >
        {/* Method + path row */}
        <div
          className="flex items-center gap-3 px-4 py-3"
          style={{ background: style.bg }}
        >
          <span
            className="text-[11px] font-bold tracking-wider px-2 py-0.5 rounded-md font-mono uppercase shrink-0"
            style={{ color: style.color, background: `${style.bg}`, border: `1px solid ${style.border}` }}
          >
            {method}
          </span>
          {isEditable ? (
            <input
              className="flex-1 bg-transparent text-[13px] font-mono text-white/80 outline-none placeholder:text-white/20"
              value={path}
              placeholder="/caminho/da/rota"
              onChange={(e) => updateAttributes({ path: e.target.value })}
            />
          ) : (
            <span className="flex-1 text-[13px] font-mono text-white/80">{path}</span>
          )}
        </div>

        {/* Summary row */}
        <div className="px-4 py-2.5 border-t" style={{ borderColor: style.border }}>
          {isEditable ? (
            <input
              className="w-full bg-transparent text-[13px] text-white/50 outline-none placeholder:text-white/20"
              value={summary}
              placeholder="Descrição breve do endpoint..."
              onChange={(e) => updateAttributes({ summary: e.target.value })}
            />
          ) : (
            <span className="text-[13px] text-white/50">{summary}</span>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
}

// ─── Tiptap Extension ─────────────────────────────────────────────────────────

export const EndpointBlockExtension = Node.create({
  name: "endpointBlock",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      routeId: { default: "" },
      method: { default: "GET" },
      path: { default: "" },
      summary: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-type='endpoint-block']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "endpoint-block" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(EndpointBlockView);
  },
});
