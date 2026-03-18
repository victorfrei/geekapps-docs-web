/**
 * SpaceCard — colored tile for spaces / workspaces.
 *
 * Design pattern:
 *  - Fixed size: h-32 w-44
 *  - Background: solid color via `bgClass` prop (e.g. "bg-purple-500")
 *    Works identically in light and dark — colored bg is intentional contrast
 *  - Icon container: 36×36 px rounded-lg bg-white/20 (translucent glass)
 *  - Icon + label: text-white
 *  - Shape: rounded-xl
 *  - Hover: opacity-90
 */

import type { LucideIcon } from "lucide-react";
import Link from "next/link";

interface SpaceCardProps {
  label: string;
  icon: LucideIcon;
  /** Tailwind solid background class, e.g. "bg-purple-500" */
  bgClass: string;
  href?: string;
}

export function SpaceCard({
  label,
  icon: Icon,
  bgClass,
  href = "#",
}: SpaceCardProps) {
  return (
    <Link
      href={href}
      className={`flex h-32 w-44 flex-col justify-between rounded-xl p-4 transition-opacity hover:opacity-90 ${bgClass}`}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20">
        <Icon className="size-4 text-white" />
      </div>
      <p className="text-sm font-medium text-white">{label}</p>
    </Link>
  );
}
