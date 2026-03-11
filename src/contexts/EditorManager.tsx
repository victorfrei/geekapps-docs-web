"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

type EditorContextType = {
  selectedBlock: string | null;
  setSelectedBlock: Dispatch<SetStateAction<string | null>>;
};

const EditorContext = createContext<EditorContextType | null>(null);

const EditorManagerProvider = ({ children }: { children: React.ReactNode }) => {
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);

  return (
    <EditorContext.Provider value={{ selectedBlock, setSelectedBlock }}>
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
