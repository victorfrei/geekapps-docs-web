"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from "react";
import { v4 as uuidv4 } from "uuid";

export type InlineStyle = "bold" | "italic" | "underline" | "strikethrough";

export type InlineNode = {
  text: string;
  styles?: InlineStyle[];
};

type EditorBlock = {
  id: string;
  type: "h1" | "p" | "h2" | "h3" | "list" | "button" | "code";
  content: InlineNode[];
};

type EditorContextType = {
  selectedBlock: string | null;
  setSelectedBlock: Dispatch<SetStateAction<string | null>>;
  blocks: EditorBlock[];
  addBlock: (data: Omit<EditorBlock, "id">) => EditorBlock;
  removeBlock: (id: string) => void;
  updateBlock: (
    id: string,
    data: Partial<EditorBlock> | ((block: EditorBlock) => Partial<EditorBlock>),
  ) => void;
  selectionRect: DOMRect | null;
  setSelectionRect: Dispatch<SetStateAction<DOMRect | null>>;
};

const EditorContext = createContext<EditorContextType | null>(null);

const EditorManagerProvider = ({ children }: { children: React.ReactNode }) => {
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<EditorBlock[]>([]);
  const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (blocks.length <= 0) {
      const defaultBlock: EditorBlock = {
        id: uuidv4(),
        type: "p",
        content: [{ text: "" }],
      };
      setBlocks([defaultBlock]);
    }
  }, [blocks]);

  useEffect(() => {
    const selection = window.getSelection();
    console.log(selection);
    if (selection?.anchorNode) {
      const node = selection.anchorNode as HTMLElement;

      console.log(node.parentElement?.closest("[data-id]"));
    }
  }, [blocks]);

  const addBlock = (data: Omit<EditorBlock, "id">) => {
    const id = uuidv4();
    const newBlock = { ...data, id };
    setBlocks((old) => [...old, newBlock]);
    return newBlock;
  };

  const removeBlock = (id: string) => {
    setBlocks((old) => [...old.filter((block) => block.id !== id)]);
  };

  const updateBlock = (
    id: string,
    data: Partial<EditorBlock> | ((block: EditorBlock) => Partial<EditorBlock>),
  ) => {
    setBlocks((old) =>
      old.map((block) => {
        if (block.id !== id) return block;

        const update = typeof data === "function" ? data(block) : data;

        return { ...block, ...update };
      }),
    );
  };

  return (
    <EditorContext.Provider
      value={{
        selectedBlock,
        setSelectedBlock,
        blocks,
        addBlock,
        removeBlock,
        updateBlock,
        selectionRect,
        setSelectionRect,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
};

const useEditor = () => {
  const context = useContext(EditorContext);

  if (!context) {
    throw new Error("O useEditor must be in a EditorManagerProvider");
  }

  return context;
};

export { EditorManagerProvider, useEditor };
