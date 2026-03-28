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
} from "@dnd-kit/sortable";
import {
  CheckIcon,
  GlobeIcon,
  Loader2Icon,
  PlayIcon,
  PlusIcon,
} from "lucide-react";
import { useState } from "react";
import { DocIcon } from "@/lib/doc-site-icons";
import type { PublishState } from "@/contexts/DocSiteContext";
import type {
  DocActionButton,
  DocHeaderTab,
  DocSiteConfig,
} from "@/lib/doc-site-types";
import { DocItem, SortableDocItem } from "../DocItem";
import { linkTarget } from "../utils";
import { ActionButtonColorPicker } from "./ActionButtonColorPicker";
import { LogoArea } from "./LogoArea";
import { colorClass } from "./colorUtils";

const MAX_TABS = 5;
const MAX_ACTION_BUTTONS = 2;

export interface DocHeaderProps {
  config: DocSiteConfig;
  mode: "editor" | "viewer";
  onUpdate?: (header: DocSiteConfig["header"]) => void;
  onLogoUpdate?: (src: string | null, text: string) => void;
  onSelectTab?: (tab: DocHeaderTab) => void;
  onPublish?: () => Promise<void>;
  publishState?: PublishState;
  previewHref?: string;
}

export function DocHeader({
  config,
  mode,
  onUpdate,
  onLogoUpdate,
  onSelectTab,
  onPublish,
  publishState = "idle",
  previewHref,
}: DocHeaderProps) {
  const [activeTabId, setActiveTabId] = useState<string | null>(
    config.header.tabs[0]?.id ?? null,
  );
  const [colorPickerForBtn, setColorPickerForBtn] = useState<string | null>(
    null,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function patchTabs(tabs: DocHeaderTab[]) {
    onUpdate?.({ ...config.header, tabs });
  }

  function patchActionButtons(actionButtons: DocActionButton[]) {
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
    <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-gray-200 dark:border-white/[0.06] bg-white/95 dark:bg-[#0a0a0b]/95 px-5 backdrop-blur-xl">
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
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={config.header.tabs.map((t) => t.id)}
              strategy={horizontalListSortingStrategy}
            >
              {config.header.tabs.map((tab) => (
                <SortableDocItem
                  key={tab.id}
                  item={{ id: tab.id, label: tab.label, href: tab.href }}
                  isActive={tab.id === activeTabId}
                  variant="tab"
                  mode="editor"
                  hrefLabel="Editar rota"
                  hrefPlaceholder="/slug-da-pagina"
                  onClick={() => {
                    setActiveTabId(tab.id);
                    onSelectTab?.(tab);
                  }}
                  onUpdateLabel={(label) =>
                    patchTabs(
                      config.header.tabs.map((t) =>
                        t.id === tab.id ? { ...t, label } : t,
                      ),
                    )
                  }
                  onUpdateHref={(href) =>
                    patchTabs(
                      config.header.tabs.map((t) =>
                        t.id === tab.id ? { ...t, href } : t,
                      ),
                    )
                  }
                  onRemove={
                    config.header.tabs.length > 1
                      ? () =>
                          patchTabs(
                            config.header.tabs.filter((t) => t.id !== tab.id),
                          )
                      : undefined
                  }
                />
              ))}
            </SortableContext>
          </DndContext>
        ) : (
          config.header.tabs.map((tab, i) => (
            <a
              key={tab.id}
              href={tab.href}
              target={linkTarget(tab.href)}
              rel={linkTarget(tab.href) ? "noopener noreferrer" : undefined}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                i === 0
                  ? "bg-gray-100 dark:bg-white/[0.07] text-gray-900 dark:text-white/90"
                  : "text-gray-500 dark:text-white/50 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-800 dark:hover:text-white/80"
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
            className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm text-gray-400 dark:text-white/25 transition-colors hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-600 dark:hover:text-white/55"
          >
            <PlusIcon className="size-3.5" />
            Nova aba
          </button>
        )}
      </div>

      {/* Right side — action buttons + auth + editor controls */}
      <div className="flex items-center gap-2">
        {mode === "editor" ? (
          <>
            {config.header.actionButtons.map((btn) => (
              <div key={btn.id} className="relative">
                <DocItem
                  item={{
                    id: btn.id,
                    label: btn.label,
                    href: btn.href,
                    icon: btn.icon,
                  }}
                  variant="action-button"
                  mode="editor"
                  hrefLabel="Editar rota"
                  hrefPlaceholder="https://... ou /rota"
                  onUpdateLabel={(label) =>
                    patchActionButtons(
                      config.header.actionButtons.map((b) =>
                        b.id === btn.id ? { ...b, label } : b,
                      ),
                    )
                  }
                  onUpdateIcon={(icon) =>
                    patchActionButtons(
                      config.header.actionButtons.map((b) =>
                        b.id === btn.id ? { ...b, icon } : b,
                      ),
                    )
                  }
                  onUpdateHref={(href) =>
                    patchActionButtons(
                      config.header.actionButtons.map((b) =>
                        b.id === btn.id ? { ...b, href } : b,
                      ),
                    )
                  }
                  onRemove={() =>
                    patchActionButtons(
                      config.header.actionButtons.filter(
                        (b) => b.id !== btn.id,
                      ),
                    )
                  }
                  onEditColor={() =>
                    setColorPickerForBtn(
                      colorPickerForBtn === btn.id ? null : btn.id,
                    )
                  }
                />
                {colorPickerForBtn === btn.id && (
                  <ActionButtonColorPicker
                    current={btn.color}
                    currentIcon={btn.icon}
                    onChange={(color) =>
                      patchActionButtons(
                        config.header.actionButtons.map((b) =>
                          b.id === btn.id ? { ...b, color } : b,
                        ),
                      )
                    }
                    onChangeIcon={(icon) =>
                      patchActionButtons(
                        config.header.actionButtons.map((b) =>
                          b.id === btn.id ? { ...b, icon } : b,
                        ),
                      )
                    }
                    onClose={() => setColorPickerForBtn(null)}
                  />
                )}
              </div>
            ))}
            {canAddButton && (
              <button
                type="button"
                onClick={() =>
                  patchActionButtons([
                    ...config.header.actionButtons,
                    {
                      id: crypto.randomUUID(),
                      label: "Novo botão",
                      href: "/",
                    },
                  ])
                }
                className="flex items-center gap-1 rounded-lg border border-dashed border-gray-300 dark:border-white/15 px-3 py-1.5 text-sm text-gray-400 dark:text-white/25 transition-colors hover:border-gray-400 dark:hover:border-white/25 hover:text-gray-600 dark:hover:text-white/55"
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
              target={linkTarget(btn.href)}
              rel={linkTarget(btn.href) ? "noopener noreferrer" : undefined}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${colorClass(btn.color)}`}
            >
              {btn.icon && <DocIcon name={btn.icon} size={14} />}
              {btn.label}
            </a>
          ))
        )}

        {/* Fixed "Entrar" button */}
        <button
          type="button"
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500"
        >
          Entrar
        </button>

        {/* Editor-only controls */}
        {mode === "editor" && (
          <>
            <span className="ml-1 h-4 w-px bg-gray-200 dark:bg-white/15" />
            {previewHref && (
              <a
                href={previewHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-full px-2 py-1 text-sm text-gray-400 dark:text-white/50 transition-colors hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-600 dark:hover:text-white/80"
              >
                <PlayIcon className="size-3.5" />
                Preview
              </a>
            )}
            <button
              type="button"
              onClick={onPublish}
              disabled={publishState === "publishing"}
              className="flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium text-gray-700 dark:text-white transition-colors hover:bg-gray-100 dark:hover:bg-white/10 disabled:opacity-60"
            >
              {publishState === "publishing" ? (
                <>
                  <Loader2Icon className="size-4 animate-spin text-emerald-400" />
                  Publicando…
                </>
              ) : publishState === "published" ? (
                <>
                  <CheckIcon className="size-4 text-emerald-400" />
                  <span className="text-emerald-500">Publicado</span>
                </>
              ) : (
                <>
                  <GlobeIcon className="size-4 text-emerald-400" />
                  Publicar
                </>
              )}
            </button>
          </>
        )}
      </div>
    </header>
  );
}
