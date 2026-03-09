"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import { useState } from "react";

// ─── Status code colors ───────────────────────────────────────────────────────

function statusStyle(code: number) {
  if (code >= 200 && code < 300) return { color: "#34d399", bg: "rgba(52,211,153,0.12)", border: "rgba(52,211,153,0.25)" };
  if (code >= 300 && code < 400) return { color: "#38bdf8", bg: "rgba(56,189,248,0.12)", border: "rgba(56,189,248,0.25)" };
  if (code >= 400 && code < 500) return { color: "#fbbf24", bg: "rgba(251,191,36,0.12)", border: "rgba(251,191,36,0.25)" };
  return { color: "#fb7185", bg: "rgba(251,113,133,0.12)", border: "rgba(251,113,133,0.25)" };
}

// ─── Node View ────────────────────────────────────────────────────────────────

function ResponseBlockView({ node, updateAttributes, editor }: NodeViewProps) {
  const { statusCode, description, bodyRaw } = node.attrs as {
    routeId: string;
    statusCode: number;
    description: string;
    bodyRaw: string;
  };

  const [expanded, setExpanded] = useState(true);
  const style = statusStyle(statusCode);
  const isEditable = editor.isEditable;

  return (
    <NodeViewWrapper className="response-block my-4" contentEditable={false}>
      <div
        className="rounded-xl overflow-hidden"
        style={{ border: `1px solid ${style.border}` }}
      >
        {/* Status row */}
        <div
          className="flex items-center gap-3 px-4 py-3 cursor-pointer select-none"
          style={{ background: style.bg }}
          onClick={() => setExpanded((v) => !v)}
        >
          <span
            className="text-[11px] font-bold tracking-wider px-2 py-0.5 rounded-md font-mono shrink-0"
            style={{ color: style.color, border: `1px solid ${style.border}` }}
          >
            {statusCode}
          </span>
          {isEditable ? (
            <input
              className="flex-1 bg-transparent text-[13px] text-white/50 outline-none placeholder:text-white/20"
              value={description}
              placeholder="Descrição da resposta..."
              onChange={(e) => updateAttributes({ description: e.target.value })}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="flex-1 text-[13px] text-white/50">{description}</span>
          )}
          <span className="text-white/20 text-[11px]">{expanded ? "▲" : "▼"}</span>
        </div>

        {/* Body */}
        {expanded && (
          <div className="border-t" style={{ borderColor: style.border }}>
            {isEditable ? (
              <textarea
                className="w-full bg-transparent text-[12px] font-mono text-white/60 outline-none resize-none px-4 py-3 placeholder:text-white/20"
                rows={Math.min(20, (bodyRaw?.split("\n").length ?? 1) + 1)}
                value={bodyRaw ?? ""}
                placeholder='{\n  "exemplo": true\n}'
                onChange={(e) => updateAttributes({ bodyRaw: e.target.value })}
              />
            ) : (
              <pre className="px-4 py-3 text-[12px] font-mono text-white/60 overflow-x-auto whitespace-pre-wrap break-all">
                {bodyRaw}
              </pre>
            )}
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}

// ─── Tiptap Extension ─────────────────────────────────────────────────────────

export const ResponseBlockExtension = Node.create({
  name: "responseBlock",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      routeId: { default: "" },
      statusCode: { default: 200 },
      description: { default: "" },
      bodyRaw: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-type='response-block']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "response-block" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResponseBlockView);
  },
});
