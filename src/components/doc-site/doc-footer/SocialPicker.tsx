"use client";

import type { DocSocialLink, SocialPlatform } from "@/lib/doc-site-types";
import { SocialSvg } from "./SocialSvg";

const ALL_PLATFORMS: SocialPlatform[] = [
  "twitter",
  "github",
  "linkedin",
  "discord",
  "youtube",
];

interface SocialPickerProps {
  existing: SocialPlatform[];
  onAdd: (social: DocSocialLink) => void;
  onClose: () => void;
}

/** Popup showing available (not yet added) social platforms as icon buttons. */
export function SocialPicker({ existing, onAdd, onClose }: SocialPickerProps) {
  const available = ALL_PLATFORMS.filter((p) => !existing.includes(p));
  if (available.length === 0) return null;

  return (
    <div className="absolute bottom-full left-0 z-50 mb-1 flex items-center gap-1 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1c1e] px-2 py-1.5 shadow-xl">
      {available.map((p) => (
        <button
          key={p}
          type="button"
          title={p}
          onClick={() => {
            onAdd({ id: crypto.randomUUID(), platform: p, href: "#" });
            onClose();
          }}
          className="rounded p-1 text-gray-400 dark:text-white/40 transition-colors hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-700 dark:hover:text-white/80"
        >
          <SocialSvg platform={p} />
        </button>
      ))}
    </div>
  );
}
