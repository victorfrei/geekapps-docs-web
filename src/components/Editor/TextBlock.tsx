"use client";

import { useEditor } from "@/contexts/EditorManager";
import { v4 as uuidv4 } from "uuid";

const TextBlock = () => {
  const id = "5c1672e2-d124-40d5-a52d-b5e5ded8a067";
  const { selectedBlock } = useEditor();

  return (
    <p
      data-id={id}
      className={`w-full h-full text-foreground/40 py-4 before:pointer-events-none before:content-["Write,_type_'/'_for_commands…"] cursor-text ${selectedBlock === id ? "before:flex" : "before:hidden"} before:text-foreground/30 before:w-full before:h-full `}
    ></p>
  );
};

export default TextBlock;
