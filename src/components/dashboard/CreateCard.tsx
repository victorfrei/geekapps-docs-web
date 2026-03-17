/**
 * CreateCard — dashed-border tile for creating a new item.
 *
 * Design pattern:
 *  - Same height as OrgCard/ProjectCard: h-44, full column width
 *  - Light: border-gray-200 text-gray-400 · hover: border-gray-300 text-gray-500
 *  - Dark:  border-white/8 text-white/25 · hover: border-white/20 text-white/50
 *  - 2 px dashed border, rounded-xl, transparent background
 *  - Centered column: PlusIcon size-5 + label text-sm
 */

import { PlusIcon } from "lucide-react";

interface CreateCardProps {
  label?: string;
  onClick?: () => void;
}

export function CreateCard({ label = "Criar item", onClick }: CreateCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-44 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 text-gray-400 transition-colors hover:border-gray-300 hover:text-gray-500 dark:border-white/8 dark:text-white/25 dark:hover:border-white/20 dark:hover:text-white/50"
    >
      <PlusIcon className="size-5" />
      <span className="text-sm">{label}</span>
    </button>
  );
}
