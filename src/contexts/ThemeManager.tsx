"use client";

import { createContext, useContext, useState } from "react";

type ThemeContextType = {
  mode: "light" | "dark";
  SetMode: (mode: "light" | "dark") => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

const ThemeManagerProvider = ({ children }: { children: React.ReactNode }) => {
  const [mode, setMode] = useState<"light" | "dark">("light");

  const SetMode = (mode: "light" | "dark") => {
    setMode(mode);

    if (mode === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <ThemeContext.Provider value={{ mode, SetMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("O useTheme must be in a ThemeManagerProvider");
  }

  return context;
};

export { ThemeManagerProvider, useTheme };
