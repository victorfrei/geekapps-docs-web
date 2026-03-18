/**
 * OrgCard — grid tile representing an organization.
 *
 * Design pattern:
 *  - h-44, full column width (grid sets columns)
 *  - Light: bg-white border-gray-100 shadow-sm · hover: border-gray-200 shadow-md
 *  - Dark:  bg-[#141415] border-white/6 shadow-none · hover: border-white/12 bg-white/[0.02]
 *  - Layout: column flex space-between (icon top, meta bottom)
 *  - Icon badge: 36×36 px rounded-lg — color cycles through PALETTE by index
 *  - Name: text-sm font-medium · Light: text-gray-900 · Dark: text-white
 *  - Subtitle: text-xs · Light: text-gray-400 · Dark: text-white/30
 */

import { BuildingIcon } from "lucide-react";
import Link from "next/link";
import type { Organization } from "@/lib/mock-data";

const PALETTE = [
  "bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400",
  "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
  "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
  "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
  "bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400",
  "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
] as const;

interface OrgCardProps {
  org: Organization;
  index: number;
}

export function OrgCard({ org, index }: OrgCardProps) {
  return (
    <Link
      href={`/organizations/${org.id}`}
      className="group flex h-44 flex-col justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-150 hover:border-gray-200 hover:shadow-md dark:border-white/6 dark:bg-[#141415] dark:shadow-none dark:hover:border-white/12 dark:hover:bg-white/2"
    >
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg ${PALETTE[index % PALETTE.length]}`}
      >
        <BuildingIcon className="size-4" />
      </div>

      <div>
        <p className="text-sm font-medium leading-tight text-gray-900 dark:text-white">
          {org.name}
        </p>
        <p className="mt-0.5 text-xs text-gray-400 dark:text-white/30">
          {org.projects.length} projeto{org.projects.length !== 1 ? "s" : ""}
        </p>
      </div>
    </Link>
  );
}
