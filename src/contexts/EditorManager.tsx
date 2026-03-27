"use client";

import {
  type CSSProperties,
  createContext,
  type Dispatch,
  type SetStateAction,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { v4 as uuidv4 } from "uuid";

export type InlineStyle =
  | "bold"
  | "italic"
  | "underline"
  | "strikethrough"
  | "code";

export type InlineNode = {
  text: string;
  styles?: InlineStyle[];
  color?: string;
  highlight?: string;
  href?: string;
};

export type LineBreakNode = {
  type: "br";
};

export type RenderNode = InlineNode | LineBreakNode;

export type BlockType =
  | "p"
  | "h1"
  | "h2"
  | "h3"
  | "quote"
  | "code"
  | "link"
  | "numbered-list"
  | "bullet-list"
  | "hr";

export type EditorBlock = {
  id: string;
  type: BlockType;
  content: InlineNode[];
  items?: InlineNode[][];
  href?: string;
  language?: string;
  textColor?: string;
  bgColor?: string;
};

type EditorContextType = {
  selectedBlock: string | null;
  setSelectedBlock: Dispatch<SetStateAction<string | null>>;
  blocks: EditorBlock[];
  addBlock: (data: Omit<EditorBlock, "id">) => EditorBlock;
  insertAfter: (afterId: string, data: Omit<EditorBlock, "id">) => EditorBlock;
  removeBlock: (id: string) => void;
  updateBlock: (
    id: string,
    data: Partial<EditorBlock> | ((block: EditorBlock) => Partial<EditorBlock>),
  ) => void;
  moveBlock: (fromId: string, toId: string) => void;
  selectionRect: DOMRect | null;
  setSelectionRect: Dispatch<SetStateAction<DOMRect | null>>;
};

const EditorContext = createContext<EditorContextType | null>(null);

const EditorManagerProvider = ({
  children,
  initialBlocks,
}: {
  children: React.ReactNode;
  initialBlocks?: EditorBlock[];
}) => {
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<EditorBlock[]>(initialBlocks ?? []);
  const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);
  const hadInitialBlocks = useRef((initialBlocks?.length ?? 0) > 0);

  useEffect(() => {
    if (blocks.length <= 0 && !hadInitialBlocks.current) {
      addBlock({ type: "p", content: [{ text: "" }] });
    }
  }, [blocks.length]);

  const addBlock = (data: Omit<EditorBlock, "id">) => {
    const id = uuidv4();
    const newBlock = { ...data, id };
    setBlocks((old) => [...old, newBlock]);
    return newBlock;
  };

  const insertAfter = (afterId: string, data: Omit<EditorBlock, "id">) => {
    const id = uuidv4();
    const newBlock = { ...data, id };
    setBlocks((old) => {
      const idx = old.findIndex((b) => b.id === afterId);
      if (idx === -1) return [...old, newBlock];
      const next = [...old];
      next.splice(idx + 1, 0, newBlock);
      return next;
    });
    return newBlock;
  };

  const removeBlock = (id: string) => {
    setBlocks((old) => [...old.filter((block) => block.id !== id)]);
  };

  const moveBlock = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    setBlocks((old) => {
      const fromIdx = old.findIndex((b) => b.id === fromId);
      const toIdx = old.findIndex((b) => b.id === toId);
      if (fromIdx === -1 || toIdx === -1) return old;
      const next = [...old];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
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
        insertAfter,
        removeBlock,
        updateBlock,
        moveBlock,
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
