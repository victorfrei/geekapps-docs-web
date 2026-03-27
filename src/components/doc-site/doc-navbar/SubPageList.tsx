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
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import type { DocNavPage, LucideIconName } from "@/lib/doc-site-types";
import { DocItem, SortableDocItem } from "../DocItem";

interface SubPageListProps {
  pages: DocNavPage[];
  parentPageId: string;
  mode: "editor" | "viewer";
  selectedPageId?: string | null;
  onSelectPage?: (pageId: string) => void;
  onRemovePage?: (pageId: string) => void;
  onUpdatePageMeta?: (
    pageId: string,
    data: { title?: string; icon?: LucideIconName; slug?: string },
  ) => void;
  onAddSubPage?: (parentPageId: string) => void;
  onReorderSubPages?: (parentPageId: string, orderedChildIds: string[]) => void;
}

export function SubPageList({
  pages,
  parentPageId,
  mode,
  selectedPageId,
  onSelectPage,
  onRemovePage,
  onUpdatePageMeta,
  onAddSubPage,
  onReorderSubPages,
}: SubPageListProps) {
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function toggleExpanded(id: string) {
    setExpandedPages((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = pages.findIndex((p) => p.id === active.id);
    const newIdx = pages.findIndex((p) => p.id === over.id);
    onReorderSubPages?.(
      parentPageId,
      arrayMove(pages, oldIdx, newIdx).map((p) => p.id),
    );
  }

  return (
    <div className="ml-3 mt-0.5 space-y-0.5 border-l border-gray-200 dark:border-white/6 pl-2">
      {mode === "editor" ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={pages.map((p) => p.id)}
            strategy={verticalListSortingStrategy}
          >
            {pages.map((child) => (
              <div key={child.id}>
                <SortableDocItem
                  item={{
                    id: child.id,
                    label: child.title,
                    icon: child.icon,
                    href: child.slug,
                  }}
                  isActive={selectedPageId === child.id}
                  isExpanded={
                    child.children?.length
                      ? expandedPages.has(child.id)
                      : undefined
                  }
                  onToggleExpand={
                    child.children?.length || mode === "editor"
                      ? () => toggleExpanded(child.id)
                      : undefined
                  }
                  variant="nav-page"
                  mode="editor"
                  hrefLabel="Editar slug"
                  hrefPlaceholder="slug-da-pagina"
                  onClick={() => onSelectPage?.(child.id)}
                  onUpdateLabel={(title) =>
                    onUpdatePageMeta?.(child.id, { title })
                  }
                  onUpdateIcon={(icon) =>
                    onUpdatePageMeta?.(child.id, { icon })
                  }
                  onUpdateHref={(slug) =>
                    onUpdatePageMeta?.(child.id, { slug })
                  }
                  onRemove={() => onRemovePage?.(child.id)}
                />
                {expandedPages.has(child.id) && child.children?.length ? (
                  <SubPageList
                    pages={child.children}
                    parentPageId={child.id}
                    mode={mode}
                    selectedPageId={selectedPageId}
                    onSelectPage={onSelectPage}
                    onRemovePage={onRemovePage}
                    onUpdatePageMeta={onUpdatePageMeta}
                    onAddSubPage={onAddSubPage}
                    onReorderSubPages={onReorderSubPages}
                  />
                ) : null}
              </div>
            ))}
          </SortableContext>
        </DndContext>
      ) : (
        pages.map((child) => (
          <div key={child.id}>
            <DocItem
              item={{ id: child.id, label: child.title, icon: child.icon }}
              isActive={selectedPageId === child.id}
              isExpanded={
                child.children?.length
                  ? expandedPages.has(child.id)
                  : undefined
              }
              onToggleExpand={
                child.children?.length
                  ? () => toggleExpanded(child.id)
                  : undefined
              }
              variant="nav-page"
              mode="viewer"
              onClick={() => onSelectPage?.(child.id)}
            />
            {expandedPages.has(child.id) && child.children?.length ? (
              <SubPageList
                pages={child.children}
                parentPageId={child.id}
                mode={mode}
                selectedPageId={selectedPageId}
                onSelectPage={onSelectPage}
                onRemovePage={onRemovePage}
                onUpdatePageMeta={onUpdatePageMeta}
                onAddSubPage={onAddSubPage}
                onReorderSubPages={onReorderSubPages}
              />
            ) : null}
          </div>
        ))
      )}

      {mode === "editor" && (
        <button
          type="button"
          onClick={() => onAddSubPage?.(parentPageId)}
          className="flex w-full items-center gap-1.5 rounded-md px-3 py-1.75 text-sm text-gray-300 dark:text-white/20 transition-colors hover:bg-gray-100 dark:hover:bg-white/4 hover:text-gray-600 dark:hover:text-white/55"
        >
          <PlusIcon className="size-3.5" />
          Sub-página
        </button>
      )}
    </div>
  );
}
