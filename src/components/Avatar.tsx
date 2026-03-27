"use client";

/**
 * Avatar — user avatar image with optional variants.
 *
 * ── Plain image (default) ─────────────────────────────────────────────────
 *   <Avatar name="jose" size={32} className="ring-2 ring-white" />
 *   Renders a rounded-full image. No interaction.
 *
 * ── Image + dropdown (menuDisplayName provided) ───────────────────────────
 *   <Avatar name="victor" menuDisplayName="Victor" menuEmail="victor@..." />
 *   Wraps image in a <button>; click opens a dropdown menu.
 *   Dropdown: user info header, Perfil / Preferências / Aparência, Sair.
 *
 * ── Profile row (displayName provided) ───────────────────────────────────
 *   <Avatar name="victor" displayName="Victor" email="victor@..." />
 *   Renders: [avatar img] | "Victor" (bold)
 *                           "victor@..." (muted, smaller)
 *   When displayName is combined with menuDisplayName (or alone), the entire
 *   row becomes the dropdown trigger. displayName/email also fill the dropdown
 *   header when menuDisplayName/menuEmail are not separately provided.
 *
 * Dropdown design pattern:
 *  - absolute top-full right-0 mt-2 w-56 rounded-xl z-50
 *  - Light: bg-white border-gray-100 shadow-xl
 *  - Dark:  bg-[#141415] border-white/8
 *  - Entry: opacity + scale(0.95→1) + y(-6→0), 120 ms, originX:1 originY:0
 *  - Click-outside via pointerdown; Escape key closes.
 */

import { LogOutIcon, MoonIcon, SettingsIcon, UserIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const MENU_ITEMS = [
  { icon: UserIcon, label: "Perfil" },
  { icon: SettingsIcon, label: "Preferências" },
  { icon: MoonIcon, label: "Aparência" },
] as const;

interface AvatarProps {
  /** Seed for the dicebear avatar image. */
  name: string;
  /** Extra classes applied to the avatar image container. */
  className?: string;
  /** Pixel dimensions for the avatar image (default 40). */
  size?: number;
  /**
   * When provided, renders a profile row: [image] | displayName / email.
   * Also used as the dropdown header name when menuDisplayName is not set.
   */
  displayName?: string;
  /**
   * Email shown in the profile row (below displayName) and in the dropdown
   * header when menuEmail is not set.
   */
  email?: string;
  /** Override name shown in the dropdown header only (defaults to displayName). */
  menuDisplayName?: string;
  /** Override email shown in the dropdown header only (defaults to email). */
  menuEmail?: string;
}

export default function Avatar({
  name,
  className,
  size = 40,
  displayName,
  email,
  menuDisplayName,
  menuEmail,
}: AvatarProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Menu is shown when either displayName or explicit menuDisplayName is set
  const dropdownName = menuDisplayName ?? displayName;
  const dropdownEmail = menuEmail ?? email;
  const hasMenu = Boolean(dropdownName);
  const hasProfileRow = Boolean(displayName);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // ── Image element ──────────────────────────────────────────────────────────
  const imgEl = (
    <div
      className={`shrink-0 overflow-hidden rounded-full size-10 ${className ?? ""}`}
    >
      <Image
        width={size}
        height={size}
        alt={name}
        src={`https://api.dicebear.com/9.x/adventurer-neutral/png?seed=${name}`}
      />
    </div>
  );

  // ── Plain image — no menu, no profile row ──────────────────────────────────
  if (!hasMenu && !hasProfileRow) return imgEl;

  // ── Dropdown panel ─────────────────────────────────────────────────────────
  const dropdownPanel = (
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
              {dropdownName}
            </p>
            {dropdownEmail && (
              <p className="text-[11px] text-gray-400 dark:text-white/30">
                {dropdownEmail}
              </p>
            )}
          </div>

          <div className="mx-2 my-1 h-px bg-gray-100 dark:bg-white/6" />

          {MENU_ITEMS.map(({ icon: Icon, label }) => (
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
  );

  // ── Profile row (avatar + name + email) ────────────────────────────────────
  if (hasProfileRow) {
    return (
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={hasMenu ? () => setOpen((v) => !v) : undefined}
          aria-label={hasMenu ? "Menu do usuário" : undefined}
          aria-expanded={hasMenu ? open : undefined}
          aria-haspopup={hasMenu ? "menu" : undefined}
          className="flex w-full items-center gap-2.5 rounded-lg px-1 py-1 transition-colors hover:bg-gray-100 dark:hover:bg-white/5"
        >
          {imgEl}
          <div className="min-w-0 text-left">
            <p className="truncate text-[13px] font-medium text-gray-800 dark:text-white/80">
              {displayName}
            </p>
            {email && (
              <p className="truncate text-[11px] text-gray-400 dark:text-white/30">
                {email}
              </p>
            )}
          </div>
        </button>
        {dropdownPanel}
      </div>
    );
  }

  // ── Image-only with dropdown ───────────────────────────────────────────────
  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu do usuário"
        aria-expanded={open}
        aria-haspopup="menu"
        className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <div
          className={`overflow-hidden rounded-full transition-opacity hover:opacity-90 ${className ?? ""}`}
        >
          <Image
            width={size}
            height={size}
            alt={name}
            src={`https://api.dicebear.com/9.x/adventurer-neutral/png?seed=${name}`}
          />
        </div>
      </button>
      {dropdownPanel}
    </div>
  );
}
