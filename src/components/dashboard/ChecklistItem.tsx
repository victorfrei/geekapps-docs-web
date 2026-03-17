"use client";

/**
 * ChecklistItem — interactive checkbox row for onboarding checklists.
 *
 * Design pattern:
 *  - Native <input type="checkbox"> visually hidden (sr-only) for a11y
 *  - Custom visual overlay via peer-checked Tailwind classes
 *    Light: border-gray-300 → bg-indigo-500 when checked
 *    Dark:  border-white/20 → bg-indigo-500 when checked
 *  - Checkmark: decorative SVG with <title> for screen readers
 *  - Label: text-sm
 *    Light: text-gray-700 · checked → text-gray-400 line-through
 *    Dark:  text-white/80 · checked → text-white/30 line-through
 */

import { type ReactNode, useState } from "react";

interface ChecklistItemProps {
  children: ReactNode;
  defaultChecked?: boolean;
}

export function ChecklistItem({
  children,
  defaultChecked = false,
}: ChecklistItemProps) {
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <label className="flex cursor-pointer select-none items-center gap-3 py-1.5">
      {/* Native checkbox (screen-reader only) */}
      <span className="relative flex h-4 w-4 shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={() => setChecked((v) => !v)}
          className="peer sr-only"
        />
        {/* Custom visual */}
        <span
          className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
            checked
              ? "border-indigo-500 bg-indigo-500"
              : "border-gray-300 bg-white peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-400 dark:border-white/20 dark:bg-transparent"
          }`}
        >
          {checked && (
            <svg
              className="h-2.5 w-2.5 text-white"
              viewBox="0 0 10 10"
              fill="none"
            >
              <title>Marcado</title>
              <path
                d="M1.5 5L4 7.5L8.5 2.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
      </span>

      <span
        className={`text-sm transition-colors ${
          checked
            ? "text-gray-400 line-through dark:text-white/30"
            : "text-gray-700 dark:text-white/80"
        }`}
      >
        {children}
      </span>
    </label>
  );
}
