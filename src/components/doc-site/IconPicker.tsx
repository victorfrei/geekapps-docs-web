"use client";

import { useState } from "react";
import { ALL_ICONS, DocIcon } from "@/lib/doc-site-icons";
import type { LucideIconName } from "@/lib/doc-site-types";

interface IconPickerProps {
  value?: LucideIconName;
  onChange: (icon: LucideIconName) => void;
  onClose: () => void;
}

export function IconPicker({ value, onChange, onClose }: IconPickerProps) {
  const [search, setSearch] = useState("");
  const filtered = ALL_ICONS.filter((name) =>
    name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-80 rounded-xl border border-white/10 bg-[#1c1c1e] p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium text-white">Escolher ícone</p>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-white/40 hover:text-white/80"
          >
            ✕
          </button>
        </div>
        <input
          type="text"
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-3 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white placeholder-white/30 outline-none focus:border-emerald-500/50"
          autoFocus
        />
        <div className="grid max-h-60 grid-cols-7 gap-1 overflow-y-auto">
          {filtered.map((name) => (
            <button
              key={name}
              type="button"
              title={name}
              onClick={() => {
                onChange(name);
                onClose();
              }}
              className={`flex items-center justify-center rounded-lg p-2 transition-colors hover:bg-white/10 ${
                value === name
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "text-white/50"
              }`}
            >
              <DocIcon name={name} size={15} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
