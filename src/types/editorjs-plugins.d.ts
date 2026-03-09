declare module "@editorjs/marker" {
  import type { InlineTool } from "@editorjs/editorjs";
  const Marker: {
    new (): InlineTool;
    isInline: boolean;
    title: string;
    shortcut?: string;
  };
  export default Marker;
}

declare module "@editorjs/checklist" {
  import type { BlockTool } from "@editorjs/editorjs";
  const Checklist: { new (...args: never[]): BlockTool };
  export default Checklist;
}
