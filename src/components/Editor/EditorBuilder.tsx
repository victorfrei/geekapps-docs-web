import { useEditor } from "@/contexts/EditorManager";
import TextBlock from "./TextBlock";

export default function EditorBuilder() {
  const { blocks } = useEditor();

  const editorBody = blocks.map((block) => {
    if (block.type === "p") {
      return (
        <TextBlock
          key={block.id}
          id={block.id}
          text={block.content as string}
          className={block.className}
          style={block.style}
        />
      );
    }

    return null;
  });

  return <>{editorBody}</>;
}
