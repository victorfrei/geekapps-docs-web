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
  ChevronRightIcon,
  LayoutGridIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { DocIcon } from "@/lib/doc-site-icons";
import type {
  DocNavPage,
  DocNavSection,
  LucideIconName,
} from "@/lib/doc-site-types";
import { ContextMenu, useContextMenu } from "../ContextMenu";
import { DocItem, SortableDocItem } from "../DocItem";
import { IconPicker } from "../IconPicker";
import { SubPageList } from "./SubPageList";

export interface SectionRowProps {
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
  onAddSubPage?: (parentPageId: string) => void;
  onReorderSubPages?: (parentPageId: string, orderedChildIds: string[]) => void;
}

export function SectionRow({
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
  onAddSubPage,
  onReorderSubPages,
}: SectionRowProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleVal, setTitleVal] = useState(section.title);
  const [iconPicker, setIconPicker] = useState(false);
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());
  const { menuState, openMenu, closeMenu } = useContextMenu();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function saveSectionTitle() {
    onUpdate?.({ title: titleVal });
    setEditingTitle(false);
  }

  function togglePageExpanded(pageId: string) {
    setExpandedPages((prev) => {
      const next = new Set(prev);
      if (next.has(pageId)) next.delete(pageId);
      else next.add(pageId);
      return next;
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = section.pages.findIndex((p) => p.id === active.id);
    const newIdx = section.pages.findIndex((p) => p.id === over.id);
    onReorderPages?.(
      arrayMove(section.pages, oldIdx, newIdx).map((p: DocNavPage) => p.id),
    );
  }

  return (
    <div className="mb-3">
      {/* Section header */}
      <div className="mb-0.5 flex items-center gap-1 px-2 py-1">
        {/* Section icon — click opens picker in editor mode */}
        {mode === "editor" ? (
          <button
            type="button"
            onClick={() => setIconPicker(true)}
            title="Alterar ícone"
            className="shrink-0 flex items-center justify-center rounded p-0.5 hover:bg-white/10"
          >
            {section.icon ? (
              <DocIcon
                name={section.icon}
                size={14}
                className="text-white/40"
              />
            ) : (
              <div className="size-[11px] rounded-sm border border-dashed border-white/20" />
            )}
          </button>
        ) : (
          section.icon && (
            <DocIcon
              name={section.icon}
              size={14}
              className="shrink-0 text-white/40"
            />
          )
        )}

        {editingTitle && mode === "editor" ? (
          <input
            type="text"
            size={Math.max(titleVal.length, 4)}
            value={titleVal}
            onChange={(e) => setTitleVal(e.target.value)}
            onBlur={saveSectionTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveSectionTitle();
              if (e.key === "Escape") setEditingTitle(false);
            }}
            className="flex-1 border-b border-emerald-500/40 bg-transparent text-sm font-medium text-gray-700 dark:text-white/80 outline-none"
            autoFocus
          />
        ) : (
          <span
            className={`flex-1 text-sm font-medium text-gray-700 dark:text-white/75 ${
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

        {/* Collapse chevron — always on the right */}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="ml-auto shrink-0 cursor-pointer p-0.5 text-gray-400 dark:text-white/25 transition-colors hover:text-gray-600 dark:hover:text-white/60"
        >
          <ChevronRightIcon
            className={`size-3 transition-transform duration-150 ${
              collapsed ? "" : "rotate-90"
            }`}
          />
        </button>
      </div>

      {/* Pages — hidden when collapsed */}
      {!collapsed && (
        <>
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
                    <div key={page.id}>
                      <SortableDocItem
                        item={{
                          id: page.id,
                          label: page.title,
                          icon: page.icon,
                          href: page.slug,
                        }}
                        isActive={selectedPageId === page.id}
                        isExpanded={
                          page.children?.length
                            ? expandedPages.has(page.id)
                            : undefined
                        }
                        onToggleExpand={
                          page.children?.length || mode === "editor"
                            ? () => togglePageExpanded(page.id)
                            : undefined
                        }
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
                      {expandedPages.has(page.id) && (
                        <SubPageList
                          pages={page.children ?? []}
                          parentPageId={page.id}
                          mode={mode}
                          selectedPageId={selectedPageId}
                          onSelectPage={onSelectPage}
                          onRemovePage={onRemovePage}
                          onUpdatePageMeta={onUpdatePageMeta}
                          onAddSubPage={onAddSubPage}
                          onReorderSubPages={onReorderSubPages}
                        />
                      )}
                    </div>
                  ))}
                </SortableContext>
              </DndContext>
            ) : (
              section.pages.map((page) => (
                <div key={page.id}>
                  <DocItem
                    item={{ id: page.id, label: page.title, icon: page.icon }}
                    isActive={selectedPageId === page.id}
                    isExpanded={
                      page.children?.length
                        ? expandedPages.has(page.id)
                        : undefined
                    }
                    onToggleExpand={
                      page.children?.length
                        ? () => togglePageExpanded(page.id)
                        : undefined
                    }
                    variant="nav-page"
                    mode="viewer"
                    onClick={() => onSelectPage?.(page.id)}
                  />
                  {expandedPages.has(page.id) && page.children?.length ? (
                    <SubPageList
                      pages={page.children}
                      parentPageId={page.id}
                      mode={mode}
                      selectedPageId={selectedPageId}
                      onSelectPage={onSelectPage}
                    />
                  ) : null}
                </div>
              ))
            )}
          </div>

          {mode === "editor" && (
            <button
              type="button"
              onClick={onAddPage}
              className="mt-0.5 flex w-full items-center gap-1.5 rounded-md px-3 py-1.75 text-sm text-gray-300 dark:text-white/25 transition-colors hover:bg-gray-100 dark:hover:bg-white/4 hover:text-gray-600 dark:hover:text-white/60"
            >
              <PlusIcon className="size-3.5" />
              Adicionar página
            </button>
          )}
        </>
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
