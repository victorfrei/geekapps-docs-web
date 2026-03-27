"use client";

import { useState } from "react";

/**
 * InlineEdit — site-wide standard for inline text editing.
 *
 * Pattern:
 *   - Renders as a <button> by default (shows the current value).
 *   - Click → switches to an <input> with autoFocus.
 *   - Blur or Enter → calls onSave(value) and returns to display mode.
 *   - Escape → cancels without saving.
 *
 * Use this component everywhere text needs to be editable in-place.
 * Never use a modal just to edit a label or a short string.
 */
export function InlineEdit({
  value,
  onSave,
  className,
  placeholder,
}: {
  value: string;
  onSave: (v: string) => void;
  className?: string;
  placeholder?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);

  if (editing) {
    return (
      <input
        autoFocus
        size={Math.max(val.length, placeholder?.length ?? 0, 3)}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={() => {
          onSave(val);
          setEditing(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onSave(val);
            setEditing(false);
          }
          if (e.key === "Escape") setEditing(false);
        }}
        placeholder={placeholder}
        className={`border-b border-emerald-500/40 bg-transparent outline-none ${className ?? ""}`}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setVal(value);
        setEditing(true);
      }}
      className={`text-left transition-colors hover:text-emerald-400 ${className ?? ""}`}
    >
      {value || <span className="opacity-30">{placeholder}</span>}
    </button>
  );
}
