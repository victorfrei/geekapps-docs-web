"use client";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GlobeIcon, Link2Icon, PencilIcon, PlayIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import type { DocHeaderTab, DocSiteConfig } from "@/lib/doc-site-types";
import { ContextMenu, useContextMenu } from "./ContextMenu";
import { InlineEdit } from "./InlineEdit";

const MAX_TABS = 5;
const MAX_ACTION_BUTTONS = 2;

interface DocHeaderProps {
  config: DocSiteConfig;
  mode: "editor" | "viewer";
  onUpdate?: (header: DocSiteConfig["header"]) => void;
  onLogoUpdate?: (src: string | null, text: string) => void;
  onSelectTab?: (tab: DocHeaderTab) => void;
  onPublish?: () => void;
  previewHref?: string;
}

function LogoArea({
  logoSrc,
  logoText,
  mode,
  onUpdate,
}: {
  logoSrc: string | null;
  logoText: string;
  mode: "editor" | "viewer";
  onUpdate?: (src: string | null, text: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {mode === "editor" ? (
        <label className="relative cursor-pointer" title="Enviar logo">
          {logoSrc ? (
            <img src={logoSrc} alt={logoText} className="h-6 w-6 rounded object-contain" />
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
              reader.onload = (ev) => onUpdate?.(ev.target?.result as string, logoText);
              reader.readAsDataURL(file);
            }}
          />
        </label>
      ) : logoSrc ? (
        <img src={logoSrc} alt={logoText} className="h-6 w-6 rounded object-contain" />
      ) : null}

      {mode === "editor" ? (
        <InlineEdit
          value={logoText}
          onSave={(v) => onUpdate?.(logoSrc, v)}
          className="text-sm font-semibold text-white"
          placeholder="Logo"
        />
      ) : (
        <span className="text-sm font-semibold text-white">{logoText}</span>
      )}
    </div>
  );
}

/**
 * SortableNavTab — draggable tab (editor mode).
 *
 * Left click    → navigate to that tab's base page (onSelect)
 * Right-click   → context menu: Edit nome, Edit rota, Remover
 * Drag          → reorder
 */
function SortableNavTab({
  tab,
  isActive,
  onSave,
  onRemove,
  onSelect,
}: {
  tab: DocHeaderTab;
  isActive: boolean;
  onSave: (t: DocHeaderTab) => void;
  onRemove: () => void;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: tab.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const [editingLabel, setEditingLabel] = useState(false);
  const [editingHref, setEditingHref] = useState(false);
  const [labelVal, setLabelVal] = useState(tab.label);
  const [hrefVal, setHrefVal] = useState(tab.href);
  const { menuState, openMenu, closeMenu } = useContextMenu();

  function saveLabel(v: string) {
    onSave({ ...tab, label: v });
    setEditingLabel(false);
  }

  function saveHref() {
    onSave({ ...tab, href: hrefVal });
    setEditingHref(false);
  }

  return (
    <div ref={setNodeRef} style={style} className="relative">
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
          className="rounded-md border border-emerald-500/40 bg-transparent px-3 py-1.5 text-sm text-white outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={onSelect}
          onContextMenu={(e) =>
            openMenu(e, [
              {
                label: "Editar nome",
                icon: <PencilIcon className="size-3.5" />,
                onClick: () => { setLabelVal(tab.label); setEditingLabel(true); },
              },
              {
                label: "Editar rota",
                icon: <Link2Icon className="size-3.5" />,
                onClick: () => { setHrefVal(tab.href); setEditingHref(true); },
              },
              {
                label: "Remover aba",
                icon: <TrashIcon className="size-3.5" />,
                onClick: onRemove,
                danger: true,
                separator: true,
              },
            ])
          }
          title="Clique para navegar · Arraste para reordenar · Botão direito para opções"
          className={`cursor-grab rounded-md px-3 py-1.5 text-sm transition-colors active:cursor-grabbing ${
            isActive
              ? "bg-white/[0.07] text-white/90"
              : "text-white/50 hover:bg-white/5 hover:text-white/80"
          }`}
          {...attributes}
          {...listeners}
        >
          {tab.label}
        </button>
      )}

      {editingHref && (
        <div className="absolute left-0 top-full z-50 mt-1.5 flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1c1c1e] px-3 py-2 shadow-xl">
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
            placeholder="/slug-da-pagina"
            className="w-48 bg-transparent text-sm text-white outline-none placeholder-white/30"
          />
        </div>
      )}

      {menuState && <ContextMenu {...menuState} onClose={closeMenu} />}
    </div>
  );
}

/**
 * ActionButton — right-side user button (editor mode).
 *
 * Right-click → context menu: Edit nome, Edit rota, Remover
 */
function ActionButton({
  btn,
  onSave,
  onRemove,
}: {
  btn: DocHeaderTab;
  onSave: (b: DocHeaderTab) => void;
  onRemove: () => void;
}) {
  const [editingLabel, setEditingLabel] = useState(false);
  const [editingHref, setEditingHref] = useState(false);
  const [labelVal, setLabelVal] = useState(btn.label);
  const [hrefVal, setHrefVal] = useState(btn.href);
  const { menuState, openMenu, closeMenu } = useContextMenu();

  function saveLabel(v: string) {
    onSave({ ...btn, label: v });
    setEditingLabel(false);
  }

  function saveHref() {
    onSave({ ...btn, href: hrefVal });
    setEditingHref(false);
  }

  return (
    <div className="relative">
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
          className="rounded-lg border border-emerald-500/40 bg-transparent px-3 py-1.5 text-sm text-white/70 outline-none"
        />
      ) : (
        <button
          type="button"
          onContextMenu={(e) =>
            openMenu(e, [
              {
                label: "Editar nome",
                icon: <PencilIcon className="size-3.5" />,
                onClick: () => { setLabelVal(btn.label); setEditingLabel(true); },
              },
              {
                label: "Editar rota",
                icon: <Link2Icon className="size-3.5" />,
                onClick: () => { setHrefVal(btn.href); setEditingHref(true); },
              },
              {
                label: "Remover botão",
                icon: <TrashIcon className="size-3.5" />,
                onClick: onRemove,
                danger: true,
                separator: true,
              },
            ])
          }
          title="Botão direito para opções"
          className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-white/70 transition-colors hover:border-white/25 hover:bg-white/5"
        >
          {btn.label}
        </button>
      )}

      {editingHref && (
        <div className="absolute right-0 top-full z-50 mt-1.5 flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1c1c1e] px-3 py-2 shadow-xl">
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
            placeholder="https://... ou /rota"
            className="w-48 bg-transparent text-sm text-white outline-none placeholder-white/30"
          />
        </div>
      )}

      {menuState && <ContextMenu {...menuState} onClose={closeMenu} />}
    </div>
  );
}

export function DocHeader({
  config,
  mode,
  onUpdate,
  onLogoUpdate,
  onSelectTab,
  onPublish,
  previewHref,
}: DocHeaderProps) {
  const [activeTabId, setActiveTabId] = useState<string | null>(
    config.header.tabs[0]?.id ?? null,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function patchTabs(tabs: DocHeaderTab[]) {
    onUpdate?.({ ...config.header, tabs });
  }

  function patchActionButtons(actionButtons: DocHeaderTab[]) {
    onUpdate?.({ ...config.header, actionButtons });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = config.header.tabs.findIndex((t) => t.id === active.id);
    const newIndex = config.header.tabs.findIndex((t) => t.id === over.id);
    patchTabs(arrayMove(config.header.tabs, oldIndex, newIndex));
  }

  const canAddTab = config.header.tabs.length < MAX_TABS;
  const canAddButton = config.header.actionButtons.length < MAX_ACTION_BUTTONS;

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-white/[0.06] bg-[#0a0a0b]/95 px-5 backdrop-blur-xl">
      {/* Logo */}
      <div className="w-52 shrink-0">
        <LogoArea
          logoSrc={config.logoSrc}
          logoText={config.logoText}
          mode={mode}
          onUpdate={onLogoUpdate}
        />
      </div>

      {/* Navigation tabs */}
      <div className="flex flex-1 items-center gap-0.5">
        {mode === "editor" ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={config.header.tabs.map((t) => t.id)}
              strategy={horizontalListSortingStrategy}
            >
              {config.header.tabs.map((tab) => (
                <SortableNavTab
                  key={tab.id}
                  tab={tab}
                  isActive={tab.id === activeTabId}
                  onSave={(updated) =>
                    patchTabs(config.header.tabs.map((t) => (t.id === updated.id ? updated : t)))
                  }
                  onRemove={() => patchTabs(config.header.tabs.filter((t) => t.id !== tab.id))}
                  onSelect={() => {
                    setActiveTabId(tab.id);
                    onSelectTab?.(tab);
                  }}
                />
              ))}
            </SortableContext>
          </DndContext>
        ) : (
          config.header.tabs.map((tab, i) => (
            <a
              key={tab.id}
              href={tab.href}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                i === 0
                  ? "bg-white/[0.07] text-white/90"
                  : "text-white/50 hover:bg-white/5 hover:text-white/80"
              }`}
            >
              {tab.label}
            </a>
          ))
        )}

        {mode === "editor" && canAddTab && (
          <button
            type="button"
            onClick={() =>
              patchTabs([
                ...config.header.tabs,
                { id: crypto.randomUUID(), label: "Nova aba", href: "/" },
              ])
            }
            className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-white/25 transition-colors hover:bg-white/5 hover:text-white/55"
          >
            <PlusIcon className="size-3.5" />
            Nova aba
          </button>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {mode === "editor" ? (
          <>
            {config.header.actionButtons.map((btn) => (
              <ActionButton
                key={btn.id}
                btn={btn}
                onSave={(updated) =>
                  patchActionButtons(
                    config.header.actionButtons.map((b) => (b.id === updated.id ? updated : b)),
                  )
                }
                onRemove={() =>
                  patchActionButtons(config.header.actionButtons.filter((b) => b.id !== btn.id))
                }
              />
            ))}
            {canAddButton && (
              <button
                type="button"
                onClick={() =>
                  patchActionButtons([
                    ...config.header.actionButtons,
                    { id: crypto.randomUUID(), label: "Novo botão", href: "/" },
                  ])
                }
                className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-white/25 transition-colors hover:bg-white/5 hover:text-white/55"
              >
                <PlusIcon className="size-3.5" />
                Novo botão
              </button>
            )}
          </>
        ) : (
          config.header.actionButtons.map((btn) => (
            <a
              key={btn.id}
              href={btn.href}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-white/70 transition-colors hover:border-white/25 hover:bg-white/5"
            >
              {btn.label}
            </a>
          ))
        )}

        {/* Fixed green "Entrar" */}
        <button
          type="button"
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500"
        >
          Entrar
        </button>

        {/* Editor controls */}
        {mode === "editor" && (
          <>
            <span className="ml-1 h-4 w-px bg-white/15" />
            {previewHref && (
              <a
                href={previewHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-full px-2 py-1 text-sm text-white/50 transition-colors hover:bg-white/10 hover:text-white/80"
              >
                <PlayIcon className="size-3.5" />
                Preview
              </a>
            )}
            <button
              type="button"
              onClick={onPublish}
              className="flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              <GlobeIcon className="size-4 text-emerald-400" />
              Publish
            </button>
          </>
        )}
      </div>
    </header>
  );
}
