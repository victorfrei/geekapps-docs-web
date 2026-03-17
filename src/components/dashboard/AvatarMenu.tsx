"use client";

/**
 * AvatarMenu — avatar button that opens a dropdown with user actions.
 *
 * Design pattern:
 *  - Trigger: avatar wrapped in a <button>, ring-2 for outline
 *  - Dropdown: position absolute top-full right-0, mt-2
 *    Light: bg-white border-gray-100 shadow-lg
 *    Dark:  bg-[#141415] border-white/8
 *  - Header row: user name (semibold) + email (muted) — not interactive
 *  - Item rows: icon (size-4) + label, text-sm
 *    Idle:    text-gray-600 hover:bg-gray-50 / dark: text-white/60 hover:bg-white/5
 *    Danger:  text-red-500 hover:bg-red-50 / dark: text-red-400 hover:bg-red-500/10
 *  - Dividers: h-px bg-gray-100 / dark:bg-white/6
 *  - Entry animation: opacity + scale (0.95 → 1) + y (-4 → 0), 120 ms
 *  - Click-outside closes the menu (mousedown listener while open)
 *  - Escape key also closes
 */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  LogOutIcon,
  MoonIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react";
import Avatar from "@/components/Avatar";

interface AvatarMenuProps {
  name: string;
  displayName?: string;
  email?: string;
}

const NAV_ITEMS = [
  { icon: UserIcon, label: "Perfil" },
  { icon: SettingsIcon, label: "Preferências" },
  { icon: MoonIcon, label: "Aparência" },
] as const;

export function AvatarMenu({
  name,
  displayName = "Victor",
  email = "victor@geekapps.dev",
}: AvatarMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on click-outside
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu do usuário"
        aria-expanded={open}
        aria-haspopup="menu"
        className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <Avatar
          name={name}
          className="cursor-pointer ring-2 ring-white transition-opacity hover:opacity-90 dark:ring-[#0a0a0b]"
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            style={{ originX: 1, originY: 0 }}
            className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-gray-100 bg-white py-1.5 shadow-xl dark:border-white/8 dark:bg-[#141415]"
          >
            {/* User info */}
            <div className="px-3.5 pb-2.5 pt-2">
              <p className="text-[13px] font-semibold text-gray-900 dark:text-white">
                {displayName}
              </p>
              <p className="text-[11px] text-gray-400 dark:text-white/30">
                {email}
              </p>
            </div>

            <div className="mx-2 my-1 h-px bg-gray-100 dark:bg-white/6" />

            {/* Nav items */}
            {NAV_ITEMS.map(({ icon: Icon, label }) => (
              <button
                key={label}
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-3 px-3.5 py-2 text-[13px] text-gray-600 transition-colors hover:bg-gray-50 dark:text-white/60 dark:hover:bg-white/5"
              >
                <Icon className="size-3.5 shrink-0 text-gray-400 dark:text-white/25" />
                {label}
              </button>
            ))}

            <div className="mx-2 my-1 h-px bg-gray-100 dark:bg-white/6" />

            {/* Danger */}
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-3 px-3.5 py-2 text-[13px] text-red-500 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
            >
              <LogOutIcon className="size-3.5 shrink-0" />
              Sair
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
