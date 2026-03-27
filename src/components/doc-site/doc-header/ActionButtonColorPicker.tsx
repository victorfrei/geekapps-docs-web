"use client";

import { useState } from "react";
import { DocIcon } from "@/lib/doc-site-icons";
import type { ActionButtonColor, LucideIconName } from "@/lib/doc-site-types";
import { IconPicker } from "../IconPicker";
import { PRESET_COLORS } from "./colorUtils";

interface ActionButtonColorPickerProps {
  current?: ActionButtonColor;
  currentIcon?: LucideIconName;
  onChange: (color: ActionButtonColor | undefined) => void;
  onChangeIcon: (icon: LucideIconName | undefined) => void;
  onClose: () => void;
}

export function ActionButtonColorPicker({
  current,
  currentIcon,
  onChange,
  onChangeIcon,
  onClose,
}: ActionButtonColorPickerProps) {
  const [showIconPicker, setShowIconPicker] = useState(false);

  if (showIconPicker) {
    return (
      <IconPicker
        value={currentIcon}
        onChange={(icon) => {
          onChangeIcon(icon);
          setShowIconPicker(false);
          onClose();
        }}
        onClose={() => setShowIconPicker(false)}
      />
    );
  }

  return (
    <div className="absolute right-0 top-full z-50 mt-1 flex flex-col gap-2 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1c1e] p-3 shadow-xl">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-white/30">
        Cor
      </p>
      <div className="flex gap-1.5">
        {/* No color (default) */}
        <button
          type="button"
          onClick={() => {
            onChange(undefined);
            onClose();
          }}
          title="Padrão"
          className={`size-5 rounded-full border-2 bg-gray-200 dark:bg-white/10 ${
            !current ? "border-emerald-500" : "border-transparent"
          }`}
        />
        {PRESET_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => {
              onChange(c.value);
              onClose();
            }}
            title={c.name}
            className={`size-5 rounded-full border-2 ${c.cls} ${
              current === c.value ? "border-emerald-500" : "border-transparent"
            }`}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setShowIconPicker(true)}
        className="mt-1 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-gray-500 dark:text-white/40 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-700 dark:hover:text-white/70"
      >
        {currentIcon && <DocIcon name={currentIcon} size={12} />}
        {currentIcon ? "Alterar ícone" : "Adicionar ícone"}
      </button>
    </div>
  );
}
