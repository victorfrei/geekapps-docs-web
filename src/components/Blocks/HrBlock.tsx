"use client";

import { useEditor } from "@/contexts/EditorManager";

const HrBlock = ({ id }: { id: string }) => {
  const { setSelectedBlock, selectedBlock } = useEditor();

  return (
    <div
      data-id={id}
      contentEditable={false}
      onMouseDown={() => setSelectedBlock(id)}
      className={`relative w-full px-22 py-3 select-none cursor-default ${
        selectedBlock === id ? "ring-2 ring-primary/30 rounded-lg" : ""
      }`}
    >
      <hr className="border-t border-border" />
    </div>
  );
};

export default HrBlock;
