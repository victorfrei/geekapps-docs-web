"use client";

import { useTheme } from "@/contexts/ThemeManager";

export default function BodyWrapper({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { mode, SetMode } = useTheme();

  console.log(mode);

  return (
    <body
      className={`antialiased transition-colors duration-500 ${mode === "dark" ? "dark" : ""}`}
    >
      <button
        className="p-2 bg-white/20 border rounded-lg z-50 cursor-pointer"
        onClick={() => {
          mode === "dark" ? SetMode("light") : SetMode("dark");
        }}
      >
        Switch Theme
      </button>
      {children}
    </body>
  );
}
