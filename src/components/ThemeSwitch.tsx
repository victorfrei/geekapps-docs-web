"use client";

import { useTheme } from "@/contexts/ThemeManager";
import { MoonIcon, SunIcon } from "lucide-react";

export default function ThemeSwitch() {
  const { mode, SetMode } = useTheme();

  return (
    <button
      className="hover:bg-foreground/10 p-2 rounded-full cursor-pointer text-foreground/50"
      onClick={() => {
        mode === "dark" ? SetMode("light") : SetMode("dark");
      }}
    >
      {mode === "dark" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
