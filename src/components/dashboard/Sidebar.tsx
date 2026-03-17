"use client";

/**
 * Sidebar — narrow icon-only navigation strip.
 *
 * Design pattern:
 *  - Width: w-12 (48 px), fixed, full height
 *  - Light: bg-white, border-gray-100 right separator
 *  - Dark:  bg-[#0a0a0b], border-white/6 right separator
 *  - Buttons: 32×32 px, rounded-lg
 *    Light hover: bg-gray-100 text-gray-600
 *    Dark  hover: bg-white/5  text-white/70
 *  - Logo badge: indigo-100/indigo-600 · dark: indigo-500/20 / indigo-400
 *  - Notification dot: red-500, ring-2 ring-white · dark: ring-[#0a0a0b]
 *  - User avatar: bg-gray-900 text-white · dark: bg-white text-gray-900
 */

import {
  Bell,
  Clock,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Tag,
  Zap,
} from "lucide-react";

const NAV_ICONS = [
  { icon: Clock, label: "Recentes" },
  { icon: Layers, label: "Páginas" },
  { icon: Zap, label: "Ações" },
  { icon: Tag, label: "Tags" },
] as const;

const ICON_BTN =
  "flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-white/30 dark:hover:bg-white/5 dark:hover:text-white/70";

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-12 flex-col items-center border-r border-gray-100 bg-white py-3 dark:border-white/6 dark:bg-[#0a0a0b]">
      {/* Logo mark */}
      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20">
        <LayoutDashboard className="size-4 text-indigo-600 dark:text-indigo-400" />
      </div>

      {/* Primary nav */}
      <nav className="mt-1 flex flex-1 flex-col items-center gap-0.5">
        {NAV_ICONS.map(({ icon: Icon, label }) => (
          <button key={label} type="button" title={label} className={ICON_BTN}>
            <Icon className="size-4" />
          </button>
        ))}
      </nav>

      {/* Bottom utilities */}
      <div className="flex flex-col items-center gap-0.5">
        <div className="relative">
          <button type="button" title="Notificações" className={ICON_BTN}>
            <Bell className="size-4" />
          </button>
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#0a0a0b]" />
        </div>

        <button type="button" title="Ajuda" className={ICON_BTN}>
          <HelpCircle className="size-4" />
        </button>

        <div className="flex h-8 w-8 select-none items-center justify-center rounded-full bg-gray-900 text-xs font-semibold text-white dark:bg-white dark:text-gray-900">
          S
        </div>
      </div>
    </aside>
  );
}
