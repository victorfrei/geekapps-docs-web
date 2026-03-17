"use no memo";
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Typography from "@tiptap/extension-typography";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { TaskList } from "@tiptap/extension-task-list";
import { TaskItem } from "@tiptap/extension-task-item";
import { common, createLowlight } from "lowlight";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/core";
import type { TiptapDoc } from "@/lib/mock-data";
import { EndpointBlockExtension } from "@/components/tiptap-nodes/endpoint-block";
import { ApiTableBlockExtension } from "@/components/tiptap-nodes/api-table-block";
import { ResponseBlockExtension } from "@/components/tiptap-nodes/response-block";
import { createSlashCommandExtension } from "@/components/tiptap-nodes/slash-command";

const lowlight = createLowlight(common);

const EMPTY_DOC: TiptapDoc = { type: "doc", content: [{ type: "paragraph" }] };

// ─── Inline styles shared ─────────────────────────────────────────────────────

const MENU_WRAP: React.CSSProperties = {
  position: "fixed",
  zIndex: 50,
  display: "flex",
  alignItems: "center",
  gap: 2,
  background: "#111113",
  border: "1px solid rgba(255,255,255,0.09)",
  borderRadius: 8,
  padding: "3px 4px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.55)",
  pointerEvents: "auto",
};

function menuBtn(active: boolean): React.CSSProperties {
  return {
    padding: "3px 8px",
    borderRadius: 5,
    border: "none",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: active ? 600 : 400,
    background: active ? "rgba(255,255,255,0.12)" : "transparent",
    color: active ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.55)",
  };
}

const DIVIDER: React.CSSProperties = {
  width: 1,
  height: 16,
  background: "rgba(255,255,255,0.08)",
  margin: "0 2px",
  flexShrink: 0,
};

// ─── Bubble menu ──────────────────────────────────────────────────────────────

function BubbleMenuPortal({ editor }: { editor: Editor }) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    function update() {
      const { selection } = editor.state;
      if (selection.empty) {
        setPos(null);
        return;
      }
      // Don't show on atom nodes
      if (
        editor.isActive("endpointBlock") ||
        editor.isActive("apiTableBlock") ||
        editor.isActive("responseBlock")
      ) {
        setPos(null);
        return;
      }

      const domSel = window.getSelection();
      if (!domSel || domSel.rangeCount === 0) {
        setPos(null);
        return;
      }
      const range = domSel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect.width) {
        setPos(null);
        return;
      }
      setPos({ top: rect.top - 44, left: rect.left });
    }

    editor.on("selectionUpdate", update);
    editor.on("blur", () => setPos(null));
    return () => {
      editor.off("selectionUpdate", update);
      editor.off("blur", () => setPos(null));
    };
  }, [editor]);

  if (!pos) return null;

  const e = editor;
  const b = (
    label: string,
    title: string,
    active: boolean,
    onClick: () => void,
  ) => (
    <button
      key={label}
      type="button"
      title={title}
      onMouseDown={(ev) => {
        ev.preventDefault();
        onClick();
      }}
      style={menuBtn(active)}
    >
      {label}
    </button>
  );

  return (
    <div style={{ ...MENU_WRAP, top: pos.top, left: pos.left }}>
      {b("B", "Negrito", e.isActive("bold"), () =>
        e.chain().focus().toggleBold().run(),
      )}
      {b("I", "Itálico", e.isActive("italic"), () =>
        e.chain().focus().toggleItalic().run(),
      )}
      {b("S̶", "Tachado", e.isActive("strike"), () =>
        e.chain().focus().toggleStrike().run(),
      )}
      {b("</>", "Código inline", e.isActive("code"), () =>
        e.chain().focus().toggleCode().run(),
      )}
      <div style={DIVIDER} />
      {b("H1", "Título 1", e.isActive("heading", { level: 1 }), () =>
        e.chain().focus().toggleHeading({ level: 1 }).run(),
      )}
      {b("H2", "Título 2", e.isActive("heading", { level: 2 }), () =>
        e.chain().focus().toggleHeading({ level: 2 }).run(),
      )}
      {b("H3", "Título 3", e.isActive("heading", { level: 3 }), () =>
        e.chain().focus().toggleHeading({ level: 3 }).run(),
      )}
      <div style={DIVIDER} />
      {b("•", "Lista", e.isActive("bulletList"), () =>
        e.chain().focus().toggleBulletList().run(),
      )}
      {b("❝", "Citação", e.isActive("blockquote"), () =>
        e.chain().focus().toggleBlockquote().run(),
      )}
    </div>
  );
}

// ─── Block handle (floating left) ────────────────────────────────────────────

function BlockHandlePortal({ editor }: { editor: Editor }) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function update() {
      const { selection, doc } = editor.state;
      const { $from, empty } = selection;
      if (!empty) {
        setPos(null);
        setShowMenu(false);
        return;
      }

      const isEmptyParagraph =
        $from.parent.type.name === "paragraph" && $from.parent.childCount === 0;

      if (!isEmptyParagraph) {
        setPos(null);
        setShowMenu(false);
        return;
      }

      // Find DOM node for current block
      const domNode = editor.view.domAtPos($from.pos - 1 < 0 ? 0 : $from.pos)
        ?.node as HTMLElement | null;
      const block =
        domNode?.closest?.("[data-node-view-wrapper], p, h1, h2, h3, li") ??
        domNode;
      if (!block) {
        setPos(null);
        return;
      }

      const rect = (block as HTMLElement).getBoundingClientRect?.();
      if (!rect) {
        setPos(null);
        return;
      }

      setPos({ top: rect.top + rect.height / 2 - 10, left: rect.left - 52 });
    }

    editor.on("selectionUpdate", update);
    editor.on("focus", update);
    editor.on("blur", () => {
      setPos(null);
      setShowMenu(false);
    });
    return () => {
      editor.off("selectionUpdate", update);
      editor.off("focus", update);
      editor.off("blur", () => {
        setPos(null);
        setShowMenu(false);
      });
    };
  }, [editor]);

  // Close menu on outside click
  useEffect(() => {
    if (!showMenu) return;
    function onDown(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setShowMenu(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [showMenu]);

  if (!pos) return null;

  const QUICK: { label: string; action: () => void }[] = [
    {
      label: "⚡ Endpoint",
      action: () =>
        editor
          .chain()
          .focus()
          .insertContent({
            type: "endpointBlock",
            attrs: { method: "GET", path: "", summary: "" },
          })
          .run(),
    },
    {
      label: "📤 Response",
      action: () =>
        editor
          .chain()
          .focus()
          .insertContent({
            type: "responseBlock",
            attrs: { statusCode: 200, description: "", bodyRaw: "" },
          })
          .run(),
    },
    {
      label: "🗂 Headers",
      action: () =>
        editor
          .chain()
          .focus()
          .insertContent({
            type: "apiTableBlock",
            attrs: { tableType: "headers", rowsJson: "[]" },
          })
          .run(),
    },
    {
      label: "⬛ Tabela",
      action: () =>
        editor
          .chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
    {
      label: "{ } Código",
      action: () => editor.chain().focus().setCodeBlock().run(),
    },
    {
      label: "✓ Checklist",
      action: () => editor.chain().focus().toggleTaskList().run(),
    },
  ];

  return (
    <div
      ref={wrapRef}
      style={{
        position: "fixed",
        top: pos.top,
        left: pos.left,
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        gap: 4,
      }}
    >
      {/* Drag handle */}
      <div
        title="Arrastar bloco"
        style={{
          color: "rgba(255,255,255,0.18)",
          fontSize: 15,
          cursor: "grab",
          userSelect: "none",
          lineHeight: 1,
        }}
      >
        ⠿
      </div>

      {/* Plus */}
      <button
        type="button"
        title="Inserir bloco"
        onClick={() => setShowMenu((v) => !v)}
        style={{
          width: 20,
          height: 20,
          borderRadius: 4,
          border: "none",
          background: showMenu
            ? "rgba(255,255,255,0.12)"
            : "rgba(255,255,255,0.07)",
          color: "rgba(255,255,255,0.55)",
          cursor: "pointer",
          fontSize: 15,
          lineHeight: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        +
      </button>

      {/* Quick-insert dropdown */}
      {showMenu && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            marginTop: 4,
            background: "#111113",
            border: "1px solid rgba(255,255,255,0.09)",
            borderRadius: 8,
            padding: 4,
            minWidth: 180,
            boxShadow: "0 8px 24px rgba(0,0,0,0.55)",
            zIndex: 50,
          }}
        >
          {QUICK.map((item) => (
            <button
              key={item.label}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                item.action();
                setShowMenu(false);
              }}
              style={{
                display: "block",
                width: "100%",
                padding: "6px 10px",
                textAlign: "left",
                background: "transparent",
                border: "none",
                borderRadius: 5,
                cursor: "pointer",
                fontSize: 12,
                color: "rgba(255,255,255,0.65)",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main editor component ────────────────────────────────────────────────────

type TiptapEditorProps = {
  initialContent: TiptapDoc | null | undefined;
  activeRouteId: string | null;
  onUpdate: (json: TiptapDoc) => void;
};

export function TiptapEditor({
  initialContent,
  activeRouteId,
  onUpdate,
}: TiptapEditorProps) {
  const activeRouteIdRef = useRef(activeRouteId);
  activeRouteIdRef.current = activeRouteId;

  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Placeholder.configure({
        placeholder: "Escreva algo ou pressione '/' para comandos...",
      }),
      Typography,
      CodeBlockLowlight.configure({ lowlight }),
      Table.configure({ resizable: false }),
      TableRow,
      TableCell,
      TableHeader,
      TaskList,
      TaskItem.configure({ nested: true }),
      EndpointBlockExtension,
      ApiTableBlockExtension,
      ResponseBlockExtension,
      createSlashCommandExtension(() => activeRouteIdRef.current),
    ],
    content: initialContent ?? EMPTY_DOC,
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "tiptap-prose outline-none min-h-[60vh]" },
    },
    onUpdate: ({ editor: e }) => {
      onUpdateRef.current(e.getJSON() as TiptapDoc);
    },
  });

  // Swap content when route changes
  const prevRouteId = useRef(activeRouteId);
  useEffect(() => {
    if (!editor || prevRouteId.current === activeRouteId) return;
    prevRouteId.current = activeRouteId;
    editor.commands.setContent(initialContent ?? EMPTY_DOC);
  }, [activeRouteId, editor, initialContent]);

  return (
    <div className="tiptap-editor-wrapper px-8 py-6 max-w-3xl mx-auto w-full">
      {editor && (
        <>
          <BubbleMenuPortal editor={editor} />
          <BlockHandlePortal editor={editor} />
        </>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
