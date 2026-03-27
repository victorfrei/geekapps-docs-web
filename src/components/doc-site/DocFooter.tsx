"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVerticalIcon,
  Link2Icon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import type {
  DocFooterConfig,
  DocFooterLink,
  SocialPlatform,
} from "@/lib/doc-site-types";
import { ContextMenu, useContextMenu } from "./ContextMenu";
import { InlineEdit } from "./InlineEdit";

const MAX_COLUMNS = 4;
const MAX_LINKS_PER_COLUMN = 10;

function SocialSvg({ platform }: { platform: SocialPlatform }) {
  if (platform === "twitter") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (platform === "github") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    );
  }
  if (platform === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    );
  }
  if (platform === "discord") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
        <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.082.116 18.1.135 18.112a19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028 14.09 14.09 0 001.226-1.994.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

/**
 * EditableLink — footer link in editor mode.
 *
 * Single click  → edit href
 * Double click  → edit label
 * Right-click   → context menu: Edit texto, Edit link, Remover
 */
function EditableLink({
  link,
  onSaveLabel,
  onSaveHref,
  onRemove,
  className,
}: {
  link: DocFooterLink;
  onSaveLabel: (v: string) => void;
  onSaveHref: (v: string) => void;
  onRemove: () => void;
  className?: string;
}) {
  const [editingLabel, setEditingLabel] = useState(false);
  const [editingHref, setEditingHref] = useState(false);
  const [labelVal, setLabelVal] = useState(link.label);
  const [hrefVal, setHrefVal] = useState(link.href);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { menuState, openMenu, closeMenu } = useContextMenu();

  function handleClick() {
    if (clickTimer.current) {
      clearTimeout(clickTimer.current);
      clickTimer.current = null;
      // Double click → edit label
      setLabelVal(link.label);
      setEditingLabel(true);
    } else {
      clickTimer.current = setTimeout(() => {
        clickTimer.current = null;
        // Single click → edit href
        setHrefVal(link.href);
        setEditingHref(true);
      }, 250);
    }
  }

  function handleContextMenu(e: React.MouseEvent) {
    openMenu(e, [
      {
        label: "Editar texto",
        icon: <PencilIcon className="size-3.5" />,
        onClick: () => {
          setLabelVal(link.label);
          setEditingLabel(true);
        },
      },
      {
        label: "Editar link",
        icon: <Link2Icon className="size-3.5" />,
        onClick: () => {
          setHrefVal(link.href);
          setEditingHref(true);
        },
      },
      {
        label: "Remover",
        icon: <TrashIcon className="size-3.5" />,
        onClick: onRemove,
        danger: true,
        separator: true,
      },
    ]);
  }

  if (editingLabel) {
    return (
      <input
        autoFocus
        value={labelVal}
        onChange={(e) => setLabelVal(e.target.value)}
        onBlur={() => {
          onSaveLabel(labelVal);
          setEditingLabel(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onSaveLabel(labelVal);
            setEditingLabel(false);
          }
          if (e.key === "Escape") setEditingLabel(false);
        }}
        className={`rounded border border-emerald-500/40 bg-transparent outline-none ${className ?? ""}`}
      />
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        title="Clique para editar link · Duplo clique para editar texto · Botão direito para opções"
        className={`text-left transition-colors hover:text-emerald-400 ${className ?? ""}`}
      >
        {link.label}
      </button>

      {editingHref && (
        <div className="absolute left-0 top-full z-50 mt-1 flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1c1c1e] px-3 py-2 shadow-xl">
          <Link2Icon className="size-3.5 shrink-0 text-white/30" />
          <input
            autoFocus
            type="text"
            value={hrefVal}
            onChange={(e) => setHrefVal(e.target.value)}
            onBlur={() => {
              onSaveHref(hrefVal);
              setEditingHref(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onSaveHref(hrefVal);
                setEditingHref(false);
              }
              if (e.key === "Escape") setEditingHref(false);
            }}
            placeholder="https://... ou /rota"
            className="w-44 bg-transparent text-sm text-white outline-none placeholder-white/30"
          />
        </div>
      )}

      {menuState && <ContextMenu {...menuState} onClose={closeMenu} />}
    </div>
  );
}

/**
 * SortableLink — draggable wrapper for EditableLink.
 * Drag handle on the left; click/double-click still work on the link itself.
 */
function SortableLink({
  link,
  onSaveLabel,
  onSaveHref,
  onRemove,
  className,
}: {
  link: DocFooterLink;
  onSaveLabel: (v: string) => void;
  onSaveHref: (v: string) => void;
  onRemove: () => void;
  className?: string;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
      }}
      className="flex items-center gap-1"
    >
      <span
        {...attributes}
        {...listeners}
        className="shrink-0 cursor-grab text-white/15 hover:text-white/45 active:cursor-grabbing"
        title="Arrastar"
      >
        <GripVerticalIcon className="size-3" />
      </span>
      <EditableLink
        link={link}
        onSaveLabel={onSaveLabel}
        onSaveHref={onSaveHref}
        onRemove={onRemove}
        className={className}
      />
    </div>
  );
}

interface DocFooterProps {
  config: DocFooterConfig;
  mode: "editor" | "viewer";
  onUpdate?: (footer: DocFooterConfig) => void;
}

export function DocFooter({ config, mode, onUpdate }: DocFooterProps) {
  const [draggedLinkId, setDraggedLinkId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function patch(fn: (c: DocFooterConfig) => DocFooterConfig) {
    onUpdate?.(fn(config));
  }

  const canAddColumn = config.columns.length < MAX_COLUMNS;

  function findColForLink(linkId: string) {
    return config.columns.find((c) => c.links.some((l) => l.id === linkId));
  }

  function findLink(linkId: string) {
    for (const col of config.columns) {
      const link = col.links.find((l) => l.id === linkId);
      if (link) return link;
    }
    return null;
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setDraggedLinkId(null);
    if (!over || active.id === over.id) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const sourceCol = findColForLink(activeId);
    if (!sourceCol) return;

    // over.id may be a link ID or a column ID (for empty columns)
    const targetCol =
      findColForLink(overId) ?? config.columns.find((c) => c.id === overId);
    if (!targetCol) return;

    const movedLink = sourceCol.links.find((l) => l.id === activeId)!;

    if (sourceCol.id === targetCol.id) {
      // Reorder within same column
      const oldIdx = sourceCol.links.findIndex((l) => l.id === activeId);
      const newIdx = sourceCol.links.findIndex((l) => l.id === overId);
      patch((c) => ({
        ...c,
        columns: c.columns.map((col) =>
          col.id === sourceCol.id
            ? { ...col, links: arrayMove(col.links, oldIdx, newIdx) }
            : col,
        ),
      }));
    } else {
      // Move to another column
      const insertIdx = targetCol.links.findIndex((l) => l.id === overId);
      const finalIdx = insertIdx === -1 ? targetCol.links.length : insertIdx;
      patch((c) => ({
        ...c,
        columns: c.columns.map((col) => {
          if (col.id === sourceCol.id) {
            return {
              ...col,
              links: col.links.filter((l) => l.id !== activeId),
            };
          }
          if (col.id === targetCol.id) {
            const newLinks = [...col.links];
            newLinks.splice(finalIdx, 0, movedLink);
            return { ...col, links: newLinks };
          }
          return col;
        }),
      }));
    }
  }

  const draggedLink = draggedLinkId ? findLink(draggedLinkId) : null;

  return (
    <footer className="border-t border-white/[0.06] bg-[#0a0a0b] px-8 py-12">
      <div className="mx-auto max-w-6xl">
        {/* Columns */}
        <div className="flex flex-wrap gap-12">
          {/* Logo col */}
          <div className="w-36 shrink-0">
            {mode === "editor" ? (
              <InlineEdit
                value={config.logoText}
                onSave={(v) => patch((c) => ({ ...c, logoText: v }))}
                className="text-sm font-semibold text-white"
                placeholder="Logo"
              />
            ) : (
              <p className="text-sm font-semibold text-white">
                {config.logoText}
              </p>
            )}
          </div>

          {/* Link columns — DnD enabled in editor mode */}
          {mode === "editor" ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={({ active }) => setDraggedLinkId(String(active.id))}
              onDragEnd={handleDragEnd}
            >
              {config.columns.map((col) => {
                const canAddLink = col.links.length < MAX_LINKS_PER_COLUMN;
                return (
                  <div key={col.id} className="min-w-28">
                    <ColumnTitle
                      title={col.title}
                      onSave={(v) =>
                        patch((c) => ({
                          ...c,
                          columns: c.columns.map((cc) =>
                            cc.id === col.id ? { ...cc, title: v } : cc,
                          ),
                        }))
                      }
                      onRemove={() =>
                        patch((c) => ({
                          ...c,
                          columns: c.columns.filter((cc) => cc.id !== col.id),
                        }))
                      }
                    />

                    <SortableContext
                      items={col.links.map((l) => l.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <ul className="space-y-2">
                        {col.links.map((link) => (
                          <li key={link.id}>
                            <SortableLink
                              link={link}
                              onSaveLabel={(v) =>
                                patch((c) => ({
                                  ...c,
                                  columns: c.columns.map((cc) =>
                                    cc.id === col.id
                                      ? {
                                          ...cc,
                                          links: cc.links.map((l) =>
                                            l.id === link.id
                                              ? { ...l, label: v }
                                              : l,
                                          ),
                                        }
                                      : cc,
                                  ),
                                }))
                              }
                              onSaveHref={(v) =>
                                patch((c) => ({
                                  ...c,
                                  columns: c.columns.map((cc) =>
                                    cc.id === col.id
                                      ? {
                                          ...cc,
                                          links: cc.links.map((l) =>
                                            l.id === link.id
                                              ? { ...l, href: v }
                                              : l,
                                          ),
                                        }
                                      : cc,
                                  ),
                                }))
                              }
                              onRemove={() =>
                                patch((c) => ({
                                  ...c,
                                  columns: c.columns.map((cc) =>
                                    cc.id === col.id
                                      ? {
                                          ...cc,
                                          links: cc.links.filter(
                                            (l) => l.id !== link.id,
                                          ),
                                        }
                                      : cc,
                                  ),
                                }))
                              }
                              className="text-sm text-white/40"
                            />
                          </li>
                        ))}
                      </ul>
                    </SortableContext>

                    {canAddLink && (
                      <button
                        type="button"
                        onClick={() =>
                          patch((c) => ({
                            ...c,
                            columns: c.columns.map((cc) =>
                              cc.id === col.id
                                ? {
                                    ...cc,
                                    links: [
                                      ...cc.links,
                                      {
                                        id: crypto.randomUUID(),
                                        label: "Novo link",
                                        href: "#",
                                      },
                                    ],
                                  }
                                : cc,
                            ),
                          }))
                        }
                        className="mt-2 flex items-center gap-1 text-xs text-white/20 transition-colors hover:text-white/60"
                      >
                        <PlusIcon className="size-3" />
                        Novo link
                      </button>
                    )}
                  </div>
                );
              })}

              <DragOverlay>
                {draggedLink ? (
                  <div className="rounded-md border border-emerald-500/30 bg-[#1c1c1e] px-2 py-0.5 text-sm text-white/70 shadow-xl">
                    {draggedLink.label}
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          ) : (
            config.columns.map((col) => (
              <div key={col.id} className="min-w-28">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/45">
                  {col.title}
                </p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.href}
                        target={link.href.includes("#") ? undefined : "_blank"}
                        className="text-sm text-white/40 transition-colors hover:text-white/75"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}

          {/* Add column */}
          {mode === "editor" && canAddColumn && (
            <div className="min-w-28">
              <button
                type="button"
                onClick={() =>
                  patch((c) => ({
                    ...c,
                    columns: [
                      ...c.columns,
                      {
                        id: crypto.randomUUID(),
                        title: "Nova coluna",
                        links: [],
                      },
                    ],
                  }))
                }
                className="flex items-center gap-1.5 rounded-lg border border-dashed border-white/10 px-3 py-2 text-xs text-white/25 transition-colors hover:border-white/25 hover:text-white/60"
              >
                <PlusIcon className="size-3.5" />
                Nova coluna
              </button>
            </div>
          )}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-6">
          {/* Copyright */}
          {mode === "editor" ? (
            <InlineEdit
              value={config.copyright}
              onSave={(v) => patch((c) => ({ ...c, copyright: v }))}
              className="text-xs text-white/30"
              placeholder="Copyright"
            />
          ) : (
            <p className="text-xs text-white/30">{config.copyright}</p>
          )}

          {/* Socials */}
          <div className="flex items-center gap-4">
            {config.socials.map((s) => (
              <a
                key={s.id}
                href={s.href}
                className="text-white/30 transition-colors hover:text-white/70"
              >
                <SocialSvg platform={s.platform} />
              </a>
            ))}
          </div>

          {/* Legal links */}
          <div className="flex items-center gap-4">
            {config.legalLinks.map((link) =>
              mode === "editor" ? (
                <EditableLink
                  key={link.id}
                  link={link}
                  onSaveLabel={(v) =>
                    patch((c) => ({
                      ...c,
                      legalLinks: c.legalLinks.map((l) =>
                        l.id === link.id ? { ...l, label: v } : l,
                      ),
                    }))
                  }
                  onSaveHref={(v) =>
                    patch((c) => ({
                      ...c,
                      legalLinks: c.legalLinks.map((l) =>
                        l.id === link.id ? { ...l, href: v } : l,
                      ),
                    }))
                  }
                  onRemove={() =>
                    patch((c) => ({
                      ...c,
                      legalLinks: c.legalLinks.filter((l) => l.id !== link.id),
                    }))
                  }
                  className="text-xs text-white/30"
                />
              ) : (
                <a
                  key={link.id}
                  href={link.href}
                  target={link.href.includes("#") ? undefined : "_blank"}
                  className="text-xs text-white/30 transition-colors hover:text-white/70"
                >
                  {link.label}
                </a>
              ),
            )}
            {mode === "editor" && (
              <button
                type="button"
                onClick={() =>
                  patch((c) => ({
                    ...c,
                    legalLinks: [
                      ...c.legalLinks,
                      {
                        id: crypto.randomUUID(),
                        label: "Novo link",
                        href: "#",
                      },
                    ],
                  }))
                }
                className="flex items-center gap-1 text-xs text-white/20 transition-colors hover:text-white/60"
              >
                <PlusIcon className="size-3" />
                Novo link legal
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Column title with context menu for edit + delete */
function ColumnTitle({
  title,
  onSave,
  onRemove,
}: {
  title: string;
  onSave: (v: string) => void;
  onRemove: () => void;
}) {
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
        className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/45"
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
        className="text-xs font-semibold uppercase tracking-wider text-white/45 transition-colors hover:text-white/65"
      >
        {title}
      </button>
      {menuState && <ContextMenu {...menuState} onClose={closeMenu} />}
    </div>
  );
}
