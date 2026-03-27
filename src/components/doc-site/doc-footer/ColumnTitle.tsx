"use client";

import { PencilIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { ContextMenu, useContextMenu } from "../ContextMenu";
import { InlineEdit } from "../InlineEdit";

interface ColumnTitleProps {
  title: string;
  onSave: (v: string) => void;
  onRemove: () => void;
}

/** Column section header with double-click edit and right-click context menu. */
export function ColumnTitle({ title, onSave, onRemove }: ColumnTitleProps) {
  const [editing, setEditing] = useState(false);
  const { menuState, openMenu, closeMenu } = useContextMenu();

  if (editing) {
    return (
      <InlineEdit
        value={title}
        onSave={(v) => {
          onSave(v);
          setEditing(false);
        }}
        className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-white/45"
        placeholder="Título"
      />
    );
  }

  return (
    <div className="mb-3">
      <button
        type="button"
        onContextMenu={(e) =>
          openMenu(e, [
            {
              label: "Editar título",
              icon: <PencilIcon className="size-3.5" />,
              onClick: () => setEditing(true),
            },
            {
              label: "Remover coluna",
              icon: <TrashIcon className="size-3.5" />,
              onClick: onRemove,
              danger: true,
              separator: true,
            },
          ])
        }
        className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-white/45 transition-colors hover:text-gray-600 dark:hover:text-white/65"
      >
        {title}
      </button>
      {menuState && <ContextMenu {...menuState} onClose={closeMenu} />}
    </div>
  );
}
