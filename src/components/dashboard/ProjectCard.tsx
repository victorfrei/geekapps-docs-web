/**
 * ProjectCard — grid tile representing a project inside an organization.
 *
 * Design pattern:
 *  - Same geometry as OrgCard: h-44, full column width
 *  - Light: bg-white border-gray-100 shadow-sm · hover: border-gray-200 shadow-md
 *  - Dark:  bg-[#141415] border-white/6 shadow-none · hover: border-white/12 bg-white/2
 *  - Layout: column flex space-between
 *    Top:    icon badge (palette by index) + environment pill
 *    Bottom: project name + base URL in mono
 *  - Environment pill:
 *      Production → green  (light: bg-emerald-100 text-emerald-700 · dark: bg-emerald-500/15 text-emerald-400)
 *      Sandbox    → amber  (light: bg-amber-100   text-amber-700   · dark: bg-amber-500/15   text-amber-400)
 */

import { GlobeIcon } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/lib/types";

const PALETTE = [
  "bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400",
  "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
  "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
  "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
  "bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400",
  "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
] as const;

const ENV_STYLES = {
  Production:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  Sandbox:
    "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
} as const;

interface ProjectCardProps {
  project: Project;
  orgId: string;
  index: number;
  listMode?: boolean;
}

export function ProjectCard({
  project,
  orgId,
  index,
  listMode,
}: ProjectCardProps) {
  const totalRoutes = project.versions.reduce(
    (vt, v) => vt + v.pages.reduce((pt, p) => pt + p.routes.length, 0),
    0,
  );

  if (listMode) {
    return (
      <Link
        href={`/organizations/${orgId}/projects/${project.id}`}
        className="flex items-center gap-4 px-4 py-3 no-underline transition-colors hover:bg-gray-50 first:rounded-t-xl last:rounded-b-xl dark:hover:bg-white/3"
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${PALETTE[index % PALETTE.length]}`}
        >
          <GlobeIcon className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-gray-900 dark:text-white">
            {project.name}
          </p>
          <p className="truncate font-mono text-[11px] text-gray-400 dark:text-white/30">
            {project.baseUrl} · {totalRoutes} rota{totalRoutes !== 1 ? "s" : ""}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${ENV_STYLES[project.environment]}`}
        >
          {project.environment}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={`/organizations/${orgId}/projects/${project.id}`}
      className="group flex h-44 flex-col justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-150 hover:border-gray-200 hover:shadow-md dark:border-white/6 dark:bg-[#141415] dark:shadow-none dark:hover:border-white/12 dark:hover:bg-white/2"
    >
      {/* Top row: icon + env pill */}
      <div className="flex items-start justify-between">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${PALETTE[index % PALETTE.length]}`}
        >
          <GlobeIcon className="size-4" />
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${ENV_STYLES[project.environment]}`}
        >
          {project.environment}
        </span>
      </div>

      {/* Bottom: name + url + route count */}
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
          {project.name}
        </p>
        <p className="mt-0.5 truncate font-mono text-[11px] text-gray-400 dark:text-white/30">
          {project.baseUrl}
        </p>
        <p className="mt-1 text-xs text-gray-400 dark:text-white/25">
          {totalRoutes} rota{totalRoutes !== 1 ? "s" : ""}
        </p>
      </div>
    </Link>
  );
}
