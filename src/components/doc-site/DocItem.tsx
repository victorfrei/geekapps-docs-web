"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronRightIcon,
  LayoutGridIcon,
  Link2Icon,
  PaletteIcon,
  PencilIcon,
  TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { DocIcon } from "@/lib/doc-site-icons";
import type { LucideIconName } from "@/lib/doc-site-types";
import { ContextMenu, useContextMenu } from "./ContextMenu";
import { IconPicker } from "./IconPicker";

export type DocItemVariant =
  | "tab"
  | "nav-page"
  | "footer-link"
  | "action-button";

/** Minimal shape shared by header tabs, navbar pages, and footer links. */
export interface DocItemData {
  id: string;
  label: string;
  icon?: LucideIconName;
  href?: string;
}

export interface DocItemProps {
  item: DocItemData;
  isActive?: boolean;
  variant: DocItemVariant;
  mode: "editor" | "viewer";
  /** Label for the href/slug context-menu item. Default: "Editar link" */
  hrefLabel?: string;
  /** Placeholder text for the href input. Default: "https://... ou /rota" */
  hrefPlaceholder?: string;
  onClick?: () => void;
  onUpdateLabel?: (label: string) => void;
  onUpdateIcon?: (icon: LucideIconName | undefined) => void;
  onUpdateHref?: (href: string) => void;
  onRemove?: () => void;
  /** When provided, renders a chevron on the right that controls expand state. */
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  /** Editor only: called when user wants to open the color picker for this item */
  onEditColor?: () => void;
}

/**
 * DocItem — unified interactive item for header tabs, navbar pages, and footer
 * links.
 *
 * Interaction standard:
 *   - 1 click on label  → onClick (navigate / select)
 *   - 2 clicks on label → inline label edit (editor mode)
 *   - icon area click   → opens icon picker (editor mode)
 *   - right-click       → context menu: edit name / link / icon / remove
 */
export function DocItem({
  item,
  isActive,
  variant,
  mode,
  hrefLabel = "Editar link",
  hrefPlaceholder = "https://... ou /rota",
  onClick,
  onUpdateLabel,
  onUpdateIcon,
  onUpdateHref,
  onRemove,
  isExpanded,
  onToggleExpand,
  onEditColor,
}: DocItemProps) {
  const [editingLabel, setEditingLabel] = useState(false);
  const [editingHref, setEditingHref] = useState(false);
  const [labelVal, setLabelVal] = useState(item.label);
  const [hrefVal, setHrefVal] = useState(item.href ?? "");
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const { menuState, openMenu, closeMenu } = useContextMenu();

  function saveLabel(v: string) {
    onUpdateLabel?.(v);
    setEditingLabel(false);
  }

  function saveHref() {
    onUpdateHref?.(hrefVal);
    setEditingHref(false);
  }

  const menuItems = [
    ...(onUpdateLabel
      ? [
          {
            label: "Editar nome",
            icon: <PencilIcon className="size-3.5" />,
            onClick: () => {
              setLabelVal(item.label);
              setEditingLabel(true);
            },
          },
        ]
      : []),
    ...(onUpdateHref
      ? [
          {
            label: hrefLabel,
            icon: <Link2Icon className="size-3.5" />,
            onClick: () => {
              setHrefVal(item.href ?? "");
              setEditingHref(true);
            },
          },
        ]
      : []),
    ...(onUpdateIcon
      ? [
          {
            label: "Alterar ícone",
            icon: <LayoutGridIcon className="size-3.5" />,
            onClick: () => setIconPickerOpen(true),
          },
        ]
      : []),
    ...(onEditColor
      ? [
          {
            label: "Editar cor",
            icon: <PaletteIcon className="size-3.5" />,
            onClick: () => onEditColor(),
          },
        ]
      : []),
    ...(onRemove
      ? [
          {
            label: "Remover",
            icon: <TrashIcon className="size-3.5" />,
            onClick: onRemove,
            danger: true as const,
            separator: true as const,
          },
        ]
      : []),
  ];

  const showIconArea = mode === "editor" && onUpdateIcon !== undefined;

  const iconArea = showIconArea ? (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setIconPickerOpen(true);
      }}
      title="Alterar ícone"
      className="shrink-0 flex cursor-pointer items-center justify-center rounded p-0.5 hover:bg-gray-200 dark:hover:bg-white/10"
    >
      {item.icon ? (
        <DocIcon
          name={item.icon}
          size={13}
          className={
            isActive ? "text-emerald-400" : "text-gray-400 dark:text-white/35"
          }
        />
      ) : (
        <div className="size-[13px] rounded-sm border border-dashed border-white/20" />
      )}
    </button>
  ) : item.icon ? (
    <DocIcon
      name={item.icon}
      size={13}
      className={`shrink-0 ${isActive ? "text-emerald-400" : "text-gray-400 dark:text-white/35"}`}
    />
  ) : null;

  const hrefPopup = editingHref ? (
    <div className="absolute left-0 top-full z-50 mt-1 flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1c1e] px-3 py-2 shadow-xl">
      <Link2Icon className="size-3.5 shrink-0 text-white/30" />
      <input
        autoFocus
        type="text"
        value={hrefVal}
        onChange={(e) => setHrefVal(e.target.value)}
        onBlur={saveHref}
        onKeyDown={(e) => {
          if (e.key === "Enter") saveHref();
          if (e.key === "Escape") setEditingHref(false);
        }}
        placeholder={hrefPlaceholder}
        className="w-44 bg-transparent text-sm text-gray-900 dark:text-white outline-none placeholder-gray-400 dark:placeholder-white/30"
      />
    </div>
  ) : null;

  const popups = (
    <>
      {hrefPopup}
      {menuState && <ContextMenu {...menuState} onClose={closeMenu} />}
      {iconPickerOpen && (
        <IconPicker
          value={item.icon}
          onChange={(icon) => {
            onUpdateIcon?.(icon);
            setIconPickerOpen(false);
          }}
          onClose={() => setIconPickerOpen(false)}
        />
      )}
    </>
  );

  // ── nav-page: background row, full-width ──────────────────────────────────
  if (variant === "nav-page") {
    return (
      <div
        className={`relative flex w-full items-center gap-2 rounded-md px-3 py-[7px] transition-colors ${
          isActive
            ? "bg-emerald-500/10"
            : "hover:bg-gray-100 dark:hover:bg-white/5"
        }`}
      >
        {iconArea}
        {editingLabel ? (
          <input
            autoFocus
            value={labelVal}
            onChange={(e) => setLabelVal(e.target.value)}
            onBlur={() => saveLabel(labelVal)}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveLabel(labelVal);
              if (e.key === "Escape") setEditingLabel(false);
            }}
            className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={onClick}
            onDoubleClick={
              mode === "editor" && onUpdateLabel
                ? () => {
                    setLabelVal(item.label);
                    setEditingLabel(true);
                  }
                : undefined
            }
            onContextMenu={
              mode === "editor" && menuItems.length > 0
                ? (e) => openMenu(e, menuItems)
                : undefined
            }
            className={`flex-1 cursor-pointer truncate text-left text-sm ${
              isActive
                ? "text-emerald-400"
                : "text-gray-500 dark:text-white/55 hover:text-gray-800 dark:hover:text-white/90"
            }`}
          >
            {item.label}
          </button>
        )}

        {/* Expand/collapse chevron for sub-pages */}
        {onToggleExpand !== undefined && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand();
            }}
            className="ml-auto shrink-0 cursor-pointer p-0.5 text-gray-300 dark:text-white/20 transition-colors hover:text-gray-600 dark:hover:text-white/60"
          >
            <ChevronRightIcon
              className={`size-3 transition-transform duration-150 ${isExpanded ? "rotate-90" : ""}`}
            />
          </button>
        )}

        {popups}
      </div>
    );
  }

  // ── tab / footer-link / action-button: inline ─────────────────────────────
  const labelVariantClass = {
    tab: `rounded-md px-3 py-1.5 text-sm transition-colors ${
      isActive
        ? "bg-gray-100 dark:bg-white/[0.07] text-gray-900 dark:text-white/90"
        : "text-gray-500 dark:text-white/50 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-800 dark:hover:text-white/80"
    }`,
    "footer-link":
      "text-left text-sm text-gray-400 dark:text-white/40 transition-colors hover:text-gray-700 dark:hover:text-white/70",
    "action-button":
      "rounded-lg border border-gray-300 dark:border-white/15 px-3 py-1.5 text-sm text-gray-700 dark:text-white/70 transition-colors hover:border-gray-400 dark:hover:border-white/25 hover:bg-gray-50 dark:hover:bg-white/5",
    "nav-page": "",
  }[variant];

  const editInputClass = {
    tab: "rounded-md border border-emerald-500/40 bg-transparent px-3 py-1.5 text-sm text-gray-900 dark:text-white outline-none",
    "footer-link":
      "rounded border border-emerald-500/40 bg-transparent text-sm text-gray-500 dark:text-white/40 outline-none",
    "action-button":
      "rounded-lg border border-emerald-500/40 bg-transparent px-3 py-1.5 text-sm text-gray-700 dark:text-white/70 outline-none",
    "nav-page": "",
  }[variant];

  return (
    <div className="relative flex items-center gap-1.5">
      {iconArea}
      {editingLabel ? (
        <input
          autoFocus
          size={Math.max(labelVal.length, 4)}
          value={labelVal}
          onChange={(e) => setLabelVal(e.target.value)}
          onBlur={() => saveLabel(labelVal)}
          onKeyDown={(e) => {
            if (e.key === "Enter") saveLabel(labelVal);
            if (e.key === "Escape") setEditingLabel(false);
          }}
          className={editInputClass}
        />
      ) : (
        <button
          type="button"
          onClick={onClick}
          onDoubleClick={
            mode === "editor" && onUpdateLabel
              ? () => {
                  setLabelVal(item.label);
                  setEditingLabel(true);
                }
              : undefined
          }
          onContextMenu={
            mode === "editor" && menuItems.length > 0
              ? (e) => openMenu(e, menuItems)
              : undefined
          }
          className={`cursor-pointer ${labelVariantClass}`}
        >
          {item.label}
        </button>
      )}
      {popups}
    </div>
  );
}

/**
 * SortableDocItem — wraps DocItem with @dnd-kit drag-and-drop.
 *
 * The **entire item** is the drag handle — no grip icon.
 * Uses activationConstraint.distance = 6 in the parent sensor so that clicks
 * still fire normally.
 */
export function SortableDocItem(props: DocItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.item.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
      }}
      {...attributes}
      {...listeners}
      className="cursor-grab active:cursor-grabbing"
      suppressHydrationWarning
    >
      <DocItem {...props} />
    </div>
  );
}
