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
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import type { DocFooterConfig, SocialPlatform } from "@/lib/doc-site-types";
import { DocItem, SortableDocItem } from "../DocItem";
import { InlineEdit } from "../InlineEdit";
import { linkTarget } from "../utils";
import { ColumnTitle } from "./ColumnTitle";
import { SocialPicker } from "./SocialPicker";
import { SocialSvg } from "./SocialSvg";

const MAX_COLUMNS = 4;
const MAX_LINKS_PER_COLUMN = 6;
const ALL_PLATFORMS: SocialPlatform[] = [
  "twitter",
  "github",
  "linkedin",
  "discord",
  "youtube",
];

export interface DocFooterProps {
  config: DocFooterConfig;
  /** Site-level logo text — shown as footer header (read-only, auto-synced with site name) */
  siteLogoText?: string;
  mode: "editor" | "viewer";
  onUpdate?: (footer: DocFooterConfig) => void;
}

export function DocFooter({
  config,
  siteLogoText,
  mode,
  onUpdate,
}: DocFooterProps) {
  const [draggedLinkId, setDraggedLinkId] = useState<string | null>(null);
  const [socialPickerOpen, setSocialPickerOpen] = useState(false);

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

    const targetCol =
      findColForLink(overId) ?? config.columns.find((c) => c.id === overId);
    if (!targetCol) return;

    const movedLink = sourceCol.links.find((l) => l.id === activeId)!;

    if (sourceCol.id === targetCol.id) {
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
  const logoDisplay = siteLogoText ?? config.logoText;

  return (
    <footer className="border-t border-gray-200 dark:border-white/[0.06] bg-white dark:bg-[#0a0a0b] px-8 py-12">
      <div className="mx-auto max-w-6xl">
        {/* Columns */}
        <div className="flex flex-wrap gap-12">
          {/* Logo col — read-only, always mirrors site name */}
          <div className="w-36 shrink-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">
              {logoDisplay || <span className="opacity-30">Logo</span>}
            </p>
          </div>

          {/* Link columns */}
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
                            <SortableDocItem
                              item={{
                                id: link.id,
                                label: link.label,
                                href: link.href,
                              }}
                              variant="footer-link"
                              mode="editor"
                              onUpdateLabel={(v) =>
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
                              onUpdateHref={(v) =>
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
                        className="mt-2 flex items-center gap-1 text-sm text-gray-300 dark:text-white/20 transition-colors hover:text-gray-600 dark:hover:text-white/60"
                      >
                        <PlusIcon className="size-3.5" />
                        Novo link
                      </button>
                    )}
                  </div>
                );
              })}

              <DragOverlay>
                {draggedLink ? (
                  <div className="rounded-md border border-emerald-500/30 bg-white dark:bg-[#1c1c1e] px-2 py-0.5 text-sm text-gray-700 dark:text-white/70 shadow-xl">
                    {draggedLink.label}
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          ) : (
            config.columns.map((col) => (
              <div key={col.id} className="min-w-28">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-white/45">
                  {col.title}
                </p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.href}
                        target={linkTarget(link.href)}
                        rel={
                          linkTarget(link.href)
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className="text-sm text-gray-400 dark:text-white/40 transition-colors hover:text-gray-700 dark:hover:text-white/75"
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
                className="flex items-center gap-1.5 rounded-lg border border-dashed border-gray-200 dark:border-white/10 px-3 py-2 text-xs text-gray-300 dark:text-white/25 transition-colors hover:border-gray-300 dark:hover:border-white/25 hover:text-gray-600 dark:hover:text-white/60"
              >
                <PlusIcon className="size-3.5" />
                Nova coluna
              </button>
            </div>
          )}
        </div>

        {/* Bottom bar — copyright left, legal links + social icons right */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 dark:border-white/[0.06] pt-6">
          {/* Copyright */}
          {mode === "editor" ? (
            <InlineEdit
              value={config.copyright}
              onSave={(v) => patch((c) => ({ ...c, copyright: v }))}
              className="text-xs text-gray-400 dark:text-white/30"
              placeholder="Copyright"
            />
          ) : (
            <p className="text-xs text-gray-400 dark:text-white/30">
              {config.copyright}
            </p>
          )}

          {/* Legal links + social icons (merged into one row) */}
          <div className="relative flex items-center gap-4">
            {config.legalLinks.map((link) =>
              mode === "editor" ? (
                <DocItem
                  key={link.id}
                  item={{ id: link.id, label: link.label, href: link.href }}
                  variant="footer-link"
                  mode="editor"
                  onUpdateLabel={(v) =>
                    patch((c) => ({
                      ...c,
                      legalLinks: c.legalLinks.map((l) =>
                        l.id === link.id ? { ...l, label: v } : l,
                      ),
                    }))
                  }
                  onUpdateHref={(v) =>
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
                />
              ) : (
                <a
                  key={link.id}
                  href={link.href}
                  target={linkTarget(link.href)}
                  rel={
                    linkTarget(link.href) ? "noopener noreferrer" : undefined
                  }
                  className="text-xs text-gray-400 dark:text-white/30 transition-colors hover:text-gray-700 dark:hover:text-white/70"
                >
                  {link.label}
                </a>
              ),
            )}

            {/* Social icons — icon-only, inline with legal links */}
            {config.socials.map((s) =>
              mode === "editor" ? (
                <div
                  key={s.id}
                  className="group relative flex items-center gap-1"
                >
                  <a
                    href={s.href}
                    target={linkTarget(s.href)}
                    rel={linkTarget(s.href) ? "noopener noreferrer" : undefined}
                    className="text-gray-400 dark:text-white/30 transition-colors hover:text-gray-700 dark:hover:text-white/70"
                    title={s.platform}
                  >
                    <SocialSvg platform={s.platform} />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      patch((c) => ({
                        ...c,
                        socials: c.socials.map((ss) =>
                          ss.id === s.id
                            ? {
                                ...ss,
                                href:
                                  prompt("URL da rede social:", ss.href) ??
                                  ss.href,
                              }
                            : ss,
                        ),
                      }))
                    }
                    className="hidden group-hover:flex items-center justify-center rounded p-0.5 text-gray-400 dark:text-white/30 hover:bg-gray-100 dark:hover:bg-white/10"
                    title="Editar link"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      patch((c) => ({
                        ...c,
                        socials: c.socials.filter((ss) => ss.id !== s.id),
                      }))
                    }
                    className="hidden group-hover:flex size-3.5 items-center justify-center rounded text-rose-400 hover:text-rose-300"
                    title="Remover"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <a
                  key={s.id}
                  href={s.href}
                  target={linkTarget(s.href)}
                  rel={linkTarget(s.href) ? "noopener noreferrer" : undefined}
                  className="text-gray-400 dark:text-white/30 transition-colors hover:text-gray-700 dark:hover:text-white/70"
                  title={s.platform}
                >
                  <SocialSvg platform={s.platform} />
                </a>
              ),
            )}

            {/* Editor add buttons */}
            {mode === "editor" && (
              <>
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
                  className="flex items-center gap-1 text-xs text-gray-300 dark:text-white/20 transition-colors hover:text-gray-600 dark:hover:text-white/60"
                >
                  <PlusIcon className="size-3" />
                  Link legal
                </button>

                {config.socials.length < ALL_PLATFORMS.length && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setSocialPickerOpen((o) => !o)}
                      className="flex items-center gap-1 text-xs text-gray-300 dark:text-white/20 transition-colors hover:text-gray-600 dark:hover:text-white/60"
                    >
                      <PlusIcon className="size-3" />
                      Social
                    </button>
                    {socialPickerOpen && (
                      <SocialPicker
                        existing={config.socials.map((s) => s.platform)}
                        onAdd={(s) =>
                          patch((c) => ({ ...c, socials: [...c.socials, s] }))
                        }
                        onClose={() => setSocialPickerOpen(false)}
                      />
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
