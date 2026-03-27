"use client";

import { InlineEdit } from "../InlineEdit";

interface LogoAreaProps {
  logoSrc: string | null;
  logoText: string;
  mode: "editor" | "viewer";
  onUpdate?: (src: string | null, text: string) => void;
}

export function LogoArea({ logoSrc, logoText, mode, onUpdate }: LogoAreaProps) {
  return (
    <div className="flex items-center gap-2">
      {mode === "editor" ? (
        <label className="relative cursor-pointer" title="Enviar logo">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={logoText}
              className="h-6 w-6 rounded object-contain"
            />
          ) : (
            <div className="flex h-6 w-6 items-center justify-center rounded bg-emerald-500/20 text-[10px] font-bold text-emerald-400">
              {logoText.slice(0, 1).toUpperCase()}
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (ev) =>
                onUpdate?.(ev.target?.result as string, logoText);
              reader.readAsDataURL(file);
            }}
          />
        </label>
      ) : logoSrc ? (
        <img
          src={logoSrc}
          alt={logoText}
          className="h-6 w-6 rounded object-contain"
        />
      ) : null}

      {mode === "editor" ? (
        <InlineEdit
          value={logoText}
          onSave={(v) => onUpdate?.(logoSrc, v)}
          className="text-sm font-semibold text-gray-900 dark:text-white"
          placeholder="Logo"
        />
      ) : (
        <span className="text-sm font-semibold text-gray-900 dark:text-white">
          {logoText}
        </span>
      )}
    </div>
  );
}
