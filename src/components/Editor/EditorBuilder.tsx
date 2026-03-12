import { useEditor, type InlineNode } from "@/contexts/EditorManager";
import TextBlock from "./TextBlock";

export default function EditorBuilder() {
  const { blocks } = useEditor();

  const editorBody = blocks.map((block) => {
    if (block.type === "p") {
      return <TextBlock key={block.id} id={block.id} content={block.content} />;
    }

    return null;
  });

  return <>{editorBody}</>;
}
