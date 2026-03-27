"use client";

import {
  LayoutGridIcon,
  Link2Icon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { DocIcon } from "@/lib/doc-site-icons";
import type {
  DocNavSection,
  DocSiteConfig,
  LucideIconName,
} from "@/lib/doc-site-types";
import { ContextMenu, useContextMenu } from "./ContextMenu";
import { IconPicker } from "./IconPicker";

interface DocNavbarProps {
  config: DocSiteConfig;
  mode: "editor" | "viewer";
  selectedPageId?: string | null;
  onSelectPage?: (pageId: string) => void;
  onAddSection?: () => void;
  onRemoveSection?: (id: string) => void;
  onUpdateSection?: (
    id: string,
    data: Partial<Pick<DocNavSection, "title" | "icon">>,
  ) => void;
  onAddPage?: (sectionId: string) => void;
  onRemovePage?: (pageId: string) => void;
  onUpdatePageMeta?: (
    pageId: string,
    data: { title?: string; icon?: LucideIconName; slug?: string },
  ) => void;
}

interface SectionRowProps {
  section: DocNavSection;
  mode: "editor" | "viewer";
  selectedPageId?: string | null;
  onSelectPage?: (pageId: string) => void;
  onRemove?: () => void;
  onUpdate?: (data: Partial<Pick<DocNavSection, "title" | "icon">>) => void;
  onAddPage?: () => void;
  onRemovePage?: (pageId: string) => void;
  onUpdatePageMeta?: (
    pageId: string,
    data: { title?: string; icon?: LucideIconName; slug?: string },
  ) => void;
}

function SectionRow({
  section,
  mode,
  selectedPageId,
  onSelectPage,
  onRemove,
  onUpdate,
  onAddPage,
  onRemovePage,
  onUpdatePageMeta,
}: SectionRowProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleVal, setTitleVal] = useState(section.title);
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editingPageTitle, setEditingPageTitle] = useState("");
  const [editingSlugId, setEditingSlugId] = useState<string | null>(null);
  const [slugVal, setSlugVal] = useState("");
  const [iconPicker, setIconPicker] = useState<"section" | string | null>(null);
  const { menuState, openMenu, closeMenu } = useContextMenu();

  function saveSectionTitle() {
    onUpdate?.({ title: titleVal });
    setEditingTitle(false);
  }

  return (
    <div className="mb-3">
      {/* Section header */}
      <div className="mb-0.5 flex items-center gap-1.5 px-2 py-1">
        {/* Icon area — click opens picker in editor mode */}
        {mode === "editor" ? (
          <button
            type="button"
            onClick={() => setIconPicker("section")}
            title="Alterar ícone"
            className="shrink-0 flex items-center justify-center rounded p-0.5 hover:bg-white/10"
          >
            {section.icon ? (
              <DocIcon
                name={section.icon}
                size={17}
                className="text-white/25"
              />
            ) : (
              <div className="size-[11px] rounded-sm border border-dashed border-white/20" />
            )}
          </button>
        ) : (
          section.icon && (
            <DocIcon
              name={section.icon}
              size={17}
              className="shrink-0 text-white/25"
            />
          )
        )}

        {editingTitle && mode === "editor" ? (
          <input
            type="text"
            value={titleVal}
            onChange={(e) => setTitleVal(e.target.value)}
            onBlur={saveSectionTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveSectionTitle();
              if (e.key === "Escape") setEditingTitle(false);
            }}
            className="flex-1 rounded border border-emerald-500/40 bg-transparent px-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/60 outline-none"
            autoFocus
          />
        ) : (
          <span
            className={`flex-1 text-[10px] font-semibold uppercase tracking-wider text-white/35 ${
              mode === "editor" ? "cursor-default select-none" : ""
            }`}
            onDoubleClick={
              mode === "editor"
                ? () => {
                    setTitleVal(section.title);
                    setEditingTitle(true);
                  }
                : undefined
            }
            onContextMenu={
              mode === "editor"
                ? (e) =>
                    openMenu(e, [
                      {
                        label: "Editar nome",
                        icon: <PencilIcon className="size-3.5" />,
                        onClick: () => {
                          setTitleVal(section.title);
                          setEditingTitle(true);
                        },
                      },
                      {
                        label: "Alterar ícone",
                        icon: <LayoutGridIcon className="size-3.5" />,
                        onClick: () => setIconPicker("section"),
                      },
                      {
                        label: "Remover seção",
                        icon: <TrashIcon className="size-3.5" />,
                        onClick: () => onRemove?.(),
                        danger: true,
                        separator: true,
                      },
                    ])
                : undefined
            }
          >
            {section.title}
          </span>
        )}
      </div>

      {/* Pages */}
      <div className="space-y-0.5">
        {section.pages.map((page) => {
          const isActive = selectedPageId === page.id;
          const isEditingTitle = editingPageId === page.id;
          const isEditingSlug = editingSlugId === page.id;

          return (
            <div key={page.id} className="relative">
              <div
                onContextMenu={
                  mode === "editor"
                    ? (e) =>
                        openMenu(e, [
                          {
                            label: "Editar nome",
                            icon: <PencilIcon className="size-3.5" />,
                            onClick: () => {
                              setEditingPageId(page.id);
                              setEditingPageTitle(page.title);
                            },
                          },
                          {
                            label: "Editar slug",
                            icon: <Link2Icon className="size-3.5" />,
                            onClick: () => {
                              setEditingSlugId(page.id);
                              setSlugVal(page.slug);
                            },
                          },
                          {
                            label: "Alterar ícone",
                            icon: <LayoutGridIcon className="size-3.5" />,
                            onClick: () => setIconPicker(page.id),
                          },
                          {
                            label: "Remover página",
                            icon: <TrashIcon className="size-3.5" />,
                            onClick: () => onRemovePage?.(page.id),
                            danger: true,
                            separator: true,
                          },
                        ])
                    : undefined
                }
                className={`flex w-full items-center gap-2 rounded-md px-3 py-[7px] text-sm transition-colors ${
                  isActive
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "text-white/55 hover:bg-white/[0.05] hover:text-white/90"
                }`}
              >
                {/* Icon area — click opens picker in editor mode */}
                {mode === "editor" ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIconPicker(page.id);
                    }}
                    title="Alterar ícone"
                    className="shrink-0 flex items-center justify-center rounded p-0.5 hover:bg-white/10"
                  >
                    {page.icon ? (
                      <DocIcon
                        name={page.icon}
                        size={16}
                        className={
                          isActive ? "text-emerald-400" : "text-white/35"
                        }
                      />
                    ) : (
                      <div className="size-[13px] rounded-sm border border-dashed border-white/20" />
                    )}
                  </button>
                ) : (
                  page.icon && (
                    <DocIcon
                      name={page.icon}
                      size={16}
                      className={
                        isActive
                          ? "shrink-0 text-emerald-400"
                          : "shrink-0 text-white/35"
                      }
                    />
                  )
                )}

                {/* Title — click selects, double-click edits name */}
                <button
                  type="button"
                  className="flex-1 truncate text-left"
                  onClick={() => onSelectPage?.(page.id)}
                  onDoubleClick={
                    mode === "editor"
                      ? () => {
                          setEditingPageId(page.id);
                          setEditingPageTitle(page.title);
                        }
                      : undefined
                  }
                >
                  {page.title}
                </button>
              </div>

              {/* Inline title edit */}
              {isEditingTitle && mode === "editor" && (
                <div className="absolute inset-x-0 top-0 z-10 px-3 py-[7px]">
                  <input
                    type="text"
                    value={editingPageTitle}
                    onChange={(e) => setEditingPageTitle(e.target.value)}
                    onBlur={() => {
                      onUpdatePageMeta?.(page.id, { title: editingPageTitle });
                      setEditingPageId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onUpdatePageMeta?.(page.id, {
                          title: editingPageTitle,
                        });
                        setEditingPageId(null);
                      }
                      if (e.key === "Escape") setEditingPageId(null);
                    }}
                    className="w-full bg-[#0e0e0f] text-sm text-white outline-none"
                    autoFocus
                  />
                </div>
              )}

              {/* Inline slug edit */}
              {isEditingSlug && mode === "editor" && (
                <div className="mx-2 mb-1 flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1.5">
                  <Link2Icon className="size-3 shrink-0 text-white/25" />
                  <input
                    type="text"
                    value={slugVal}
                    onChange={(e) => setSlugVal(e.target.value)}
                    onBlur={() => {
                      onUpdatePageMeta?.(page.id, { slug: slugVal });
                      setEditingSlugId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onUpdatePageMeta?.(page.id, { slug: slugVal });
                        setEditingSlugId(null);
                      }
                      if (e.key === "Escape") setEditingSlugId(null);
                    }}
                    placeholder="slug-da-pagina"
                    className="flex-1 bg-transparent text-xs text-white/60 outline-none placeholder-white/20"
                    autoFocus
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add page */}
      {mode === "editor" && (
        <button
          type="button"
          onClick={onAddPage}
          className="mt-0.5 flex w-full items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-white/25 transition-colors hover:bg-white/[0.04] hover:text-white/60"
        >
          <PlusIcon className="size-3" />
          Adicionar página
        </button>
      )}

      {/* Context menu (section-level) */}
      {menuState && <ContextMenu {...menuState} onClose={closeMenu} />}

      {/* Icon picker */}
      {iconPicker !== null && (
        <IconPicker
          value={
            iconPicker === "section"
              ? section.icon
              : section.pages.find((p) => p.id === iconPicker)?.icon
          }
          onChange={(icon) => {
            if (iconPicker === "section") {
              onUpdate?.({ icon });
            } else {
              onUpdatePageMeta?.(iconPicker as string, { icon });
            }
          }}
          onClose={() => setIconPicker(null)}
        />
      )}
    </div>
  );
}

export function DocNavbar({
  config,
  mode,
  selectedPageId,
  onSelectPage,
  onAddSection,
  onRemoveSection,
  onUpdateSection,
  onAddPage,
  onRemovePage,
  onUpdatePageMeta,
}: DocNavbarProps) {
  const [search, setSearch] = useState("");

  const navSections = search
    ? config.navbar
        .map((s) => ({
          ...s,
          pages: s.pages.filter((p) =>
            p.title.toLowerCase().includes(search.toLowerCase()),
          ),
        }))
        .filter((s) => s.pages.length > 0)
    : config.navbar;

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-white/[0.06] bg-[#0e0e0f]">
      <div className="flex h-full flex-col">
        {/* Search */}
        <div className="border-b border-white/[0.05] p-3">
          <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2">
            <svg
              className="size-3.5 shrink-0 text-white/30"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-sm text-white placeholder-white/25 outline-none"
            />
          </div>
        </div>

        {/* Sections */}
        <div className="flex-1 overflow-y-auto px-2 py-3">
          {navSections.map((section) => (
            <SectionRow
              key={section.id}
              section={section}
              mode={mode}
              selectedPageId={selectedPageId}
              onSelectPage={onSelectPage}
              onRemove={() => onRemoveSection?.(section.id)}
              onUpdate={(data) => onUpdateSection?.(section.id, data)}
              onAddPage={() => onAddPage?.(section.id)}
              onRemovePage={onRemovePage}
              onUpdatePageMeta={onUpdatePageMeta}
            />
          ))}

          {mode === "editor" && (
            <button
              type="button"
              onClick={onAddSection}
              className="mt-2 flex w-full items-center gap-2 rounded-lg border border-dashed border-white/10 px-3 py-2 text-sm text-white/30 transition-colors hover:border-white/20 hover:text-white/60"
            >
              <PlusIcon className="size-4" />
              Nova seção
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
