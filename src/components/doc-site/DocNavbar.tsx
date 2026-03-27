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
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  LayoutGridIcon,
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
import { DocItem, SortableDocItem } from "./DocItem";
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
  onReorderPages?: (sectionId: string, orderedPageIds: string[]) => void;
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
  onReorderPages?: (orderedPageIds: string[]) => void;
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
  onReorderPages,
}: SectionRowProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleVal, setTitleVal] = useState(section.title);
  const [iconPicker, setIconPicker] = useState(false);
  const { menuState, openMenu, closeMenu } = useContextMenu();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function saveSectionTitle() {
    onUpdate?.({ title: titleVal });
    setEditingTitle(false);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = section.pages.findIndex((p) => p.id === active.id);
    const newIdx = section.pages.findIndex((p) => p.id === over.id);
    onReorderPages?.(
      arrayMove(section.pages, oldIdx, newIdx).map((p) => p.id),
    );
  }

  return (
    <div className="mb-3">
      {/* Section header */}
      <div className="mb-0.5 flex items-center gap-1.5 px-2 py-1">
        {mode === "editor" ? (
          <button
            type="button"
            onClick={() => setIconPicker(true)}
            title="Alterar ícone"
            className="shrink-0 flex items-center justify-center rounded p-0.5 hover:bg-white/10"
          >
            {section.icon ? (
              <DocIcon name={section.icon} size={17} className="text-white/25" />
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
                        onClick: () => setIconPicker(true),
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
        {mode === "editor" ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={section.pages.map((p) => p.id)}
              strategy={verticalListSortingStrategy}
            >
              {section.pages.map((page) => (
                <SortableDocItem
                  key={page.id}
                  item={{
                    id: page.id,
                    label: page.title,
                    icon: page.icon,
                    href: page.slug,
                  }}
                  isActive={selectedPageId === page.id}
                  variant="nav-page"
                  mode="editor"
                  hrefLabel="Editar slug"
                  hrefPlaceholder="slug-da-pagina"
                  onClick={() => onSelectPage?.(page.id)}
                  onUpdateLabel={(title) =>
                    onUpdatePageMeta?.(page.id, { title })
                  }
                  onUpdateIcon={(icon) =>
                    onUpdatePageMeta?.(page.id, { icon })
                  }
                  onUpdateHref={(slug) =>
                    onUpdatePageMeta?.(page.id, { slug })
                  }
                  onRemove={() => onRemovePage?.(page.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        ) : (
          section.pages.map((page) => (
            <DocItem
              key={page.id}
              item={{ id: page.id, label: page.title, icon: page.icon }}
              isActive={selectedPageId === page.id}
              variant="nav-page"
              mode="viewer"
              onClick={() => onSelectPage?.(page.id)}
            />
          ))
        )}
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

      {menuState && <ContextMenu {...menuState} onClose={closeMenu} />}

      {iconPicker && (
        <IconPicker
          value={section.icon}
          onChange={(icon) => {
            onUpdate?.({ icon });
            setIconPicker(false);
          }}
          onClose={() => setIconPicker(false)}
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
  onReorderPages,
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
              onReorderPages={(ids) => onReorderPages?.(section.id, ids)}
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
