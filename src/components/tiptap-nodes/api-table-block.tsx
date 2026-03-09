"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import type { HeaderEntry, ParamEntry } from "@/lib/mock-data";
import { createHeaderId, createParamId } from "@/lib/field-utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type TableType = "headers" | "queryParams" | "pathParams";

type Row = HeaderEntry | ParamEntry;

// ─── Column config per table type ─────────────────────────────────────────────

const COLUMNS: Record<TableType, { key: string; label: string; mono?: boolean }[]> = {
  headers: [
    { key: "key", label: "Chave", mono: true },
    { key: "value", label: "Valor", mono: true },
    { key: "description", label: "Descrição" },
  ],
  queryParams: [
    { key: "key", label: "Parâmetro", mono: true },
    { key: "value", label: "Exemplo", mono: true },
    { key: "required", label: "Obrigatório" },
    { key: "description", label: "Descrição" },
  ],
  pathParams: [
    { key: "key", label: "Parâmetro", mono: true },
    { key: "value", label: "Exemplo", mono: true },
    { key: "description", label: "Descrição" },
  ],
};

const LABELS: Record<TableType, string> = {
  headers: "Headers",
  queryParams: "Query Parameters",
  pathParams: "Path Parameters",
};

function emptyRow(tableType: TableType): Row {
  if (tableType === "headers") {
    return { id: createHeaderId(), key: "", value: "", description: "", enabled: true } as HeaderEntry;
  }
  return { id: createParamId(), key: "", value: "", description: "", required: false } as ParamEntry;
}

// ─── Node View ────────────────────────────────────────────────────────────────

function ApiTableBlockView({ node, updateAttributes, editor }: NodeViewProps) {
  const { tableType, rowsJson } = node.attrs as { tableType: TableType; rowsJson: string; routeId: string };
  const rows: Row[] = (() => {
    try { return JSON.parse(rowsJson) as Row[]; } catch { return []; }
  })();

  const cols = COLUMNS[tableType];
  const isEditable = editor.isEditable;

  function updateRows(newRows: Row[]) {
    updateAttributes({ rowsJson: JSON.stringify(newRows) });
  }

  function updateCell(rowIdx: number, colKey: string, value: string | boolean) {
    const updated = rows.map((r, i) => i === rowIdx ? { ...r, [colKey]: value } : r);
    updateRows(updated);
  }

  function addRow() {
    updateRows([...rows, emptyRow(tableType)]);
  }

  function removeRow(idx: number) {
    updateRows(rows.filter((_, i) => i !== idx));
  }

  return (
    <NodeViewWrapper className="api-table-block my-4" contentEditable={false}>
      <div className="rounded-xl border border-white/6 overflow-hidden">
        {/* Table header label */}
        <div className="px-4 py-2 border-b border-white/6 bg-white/[0.02] flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white/30">
            {LABELS[tableType]}
          </span>
          {isEditable && (
            <button
              type="button"
              onClick={addRow}
              className="text-[11px] text-white/30 hover:text-white/60 transition-colors"
            >
              + Adicionar
            </button>
          )}
        </div>

        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-white/6 bg-white/[0.015]">
              {cols.map((col) => (
                <th key={col.key} className="text-left px-4 py-2.5 text-white/30 font-medium">
                  {col.label}
                </th>
              ))}
              {isEditable && <th className="w-8" />}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={cols.length + (isEditable ? 1 : 0)} className="px-4 py-3 text-white/20 text-center text-[11px]">
                  {isEditable ? "Nenhuma entrada. Clique em + Adicionar." : "—"}
                </td>
              </tr>
            ) : (
              rows.map((row, rowIdx) => (
                <tr key={row.id} className="border-b border-white/4 last:border-0">
                  {cols.map((col) => {
                    const val = (row as Record<string, unknown>)[col.key];

                    if (col.key === "required") {
                      return (
                        <td key={col.key} className="px-4 py-2.5">
                          {isEditable ? (
                            <input
                              type="checkbox"
                              checked={!!val}
                              onChange={(e) => updateCell(rowIdx, col.key, e.target.checked)}
                              className="accent-rose-400"
                            />
                          ) : val ? (
                            <span className="text-[10px] text-rose-400 font-medium">Sim</span>
                          ) : (
                            <span className="text-[11px] text-white/25">—</span>
                          )}
                        </td>
                      );
                    }

                    return (
                      <td key={col.key} className="px-4 py-2.5">
                        {isEditable ? (
                          <input
                            className={`w-full bg-transparent outline-none text-white/70 placeholder:text-white/20 ${col.mono ? "font-mono" : ""}`}
                            value={String(val ?? "")}
                            placeholder={col.label.toLowerCase()}
                            onChange={(e) => updateCell(rowIdx, col.key, e.target.value)}
                          />
                        ) : (
                          <span className={`text-white/70 ${col.mono ? "font-mono" : ""}`}>
                            {String(val ?? "")}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  {isEditable && (
                    <td className="px-2 py-2.5">
                      <button
                        type="button"
                        onClick={() => removeRow(rowIdx)}
                        className="text-white/15 hover:text-rose-400 transition-colors text-[11px]"
                      >
                        ✕
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </NodeViewWrapper>
  );
}

// ─── Tiptap Extension ─────────────────────────────────────────────────────────

export const ApiTableBlockExtension = Node.create({
  name: "apiTableBlock",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      routeId: { default: "" },
      tableType: { default: "headers" },
      rowsJson: { default: "[]" },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-type='api-table-block']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "api-table-block" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ApiTableBlockView);
  },
});
