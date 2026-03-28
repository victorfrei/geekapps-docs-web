"use client";

import { createContext, useContext, useEffect, useState } from "react";

type ThemeContextType = {
  mode: "light" | "dark";
  SetMode: (mode: "light" | "dark") => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

const ThemeManagerProvider = ({ children }: { children: React.ReactNode }) => {
  const [mode, setMode] = useState<"light" | "dark">("light");

  useEffect(() => {
    const savedMode = localStorage.getItem("theme") as "dark" | "light" | null;
    if (savedMode) {
      setMode(savedMode);
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      setMode(prefersDark ? "dark" : "light");
    }
  }, []);

  useEffect(() => {
    if (mode === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [mode]);

  const SetMode = (mode: "light" | "dark") => {
    setMode(mode);
    localStorage.setItem("theme", mode);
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
