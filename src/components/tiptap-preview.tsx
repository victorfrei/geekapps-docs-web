"use no memo";
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Typography from "@tiptap/extension-typography";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { TaskList } from "@tiptap/extension-task-list";
import { TaskItem } from "@tiptap/extension-task-item";
import { common, createLowlight } from "lowlight";
import { useEffect } from "react";
import type { TiptapDoc } from "@/lib/mock-data";
import { EndpointBlockExtension } from "@/components/tiptap-nodes/endpoint-block";
import { ApiTableBlockExtension } from "@/components/tiptap-nodes/api-table-block";
import { ResponseBlockExtension } from "@/components/tiptap-nodes/response-block";

const lowlight = createLowlight(common);

const EMPTY_DOC: TiptapDoc = { type: "doc", content: [{ type: "paragraph" }] };

type TiptapPreviewProps = {
  content: TiptapDoc | null | undefined;
  activeRouteId?: string | null;
};

export function TiptapPreview({ content, activeRouteId }: TiptapPreviewProps) {
  const editor = useEditor({
    editable: false,
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Typography,
      CodeBlockLowlight.configure({ lowlight }),
      Table,
      TableRow,
      TableCell,
      TableHeader,
      TaskList,
      TaskItem.configure({ nested: true }),
      EndpointBlockExtension,
      ApiTableBlockExtension,
      ResponseBlockExtension,
    ],
    content: content ?? EMPTY_DOC,
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "tiptap-prose outline-none" },
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.commands.setContent(content ?? EMPTY_DOC);
  }, [activeRouteId, content, editor]);

  return (
    <div className="tiptap-editor-wrapper px-8 py-6 max-w-3xl mx-auto w-full">
      <EditorContent editor={editor} />
    </div>
  );
}
