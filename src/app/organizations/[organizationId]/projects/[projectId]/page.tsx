import { BookOpenTextIcon, ChevronDownIcon, GlobeIcon } from "lucide-react";
import { notFound } from "next/navigation";
import { Light } from "react-syntax-highlighter";
import javascript from "react-syntax-highlighter/dist/esm/languages/hljs/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/hljs/json";
import Avatar from "@/components/Avatar";
import { ProjectEditorShell } from "@/components/dashboard/ProjectEditorShell";
import ThemeSwitch from "@/components/ThemeSwitch";
import { getOrganization, getProject } from "@/lib/mock-data";

Light.registerLanguage("javascript", javascript);
Light.registerLanguage("json", json);

export default async function ProjectManagementPage({
  params,
}: {
  params: Promise<{ organizationId: string; projectId: string }>;
}) {
  const { organizationId, projectId } = await params;
  const organization = getOrganization(organizationId);
  const project = getProject(organizationId, projectId);

  if (!organization || !project) notFound();

  return (
    <div className="flex h-full w-full flex-col bg-white dark:bg-[#0a0a0b]">
      {/* ── Top navbar ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-gray-100 bg-white/90 px-5 backdrop-blur-sm dark:border-white/6 dark:bg-[#0a0a0b]/90">
        {/* Left — breadcrumb + project name */}
        <div className="flex min-w-0 items-center gap-2">
          {/* Logo / back icon */}
          <a
            href={`/organizations/${organizationId}`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-white/30 dark:hover:bg-white/5 dark:hover:text-white/70"
            title={`Voltar para ${organization.name}`}
          >
            <BookOpenTextIcon className="size-4" />
          </a>

          <span className="text-gray-200 dark:text-white/10" aria-hidden>
            /
          </span>

          {/* Org breadcrumb */}
          <a
            href={`/organizations/${organizationId}`}
            className="hidden truncate text-sm text-gray-400 transition-colors hover:text-gray-600 dark:text-white/30 dark:hover:text-white/60 sm:block"
          >
            {organization.name}
          </a>

          <span
            className="hidden text-gray-200 dark:text-white/10 sm:block"
            aria-hidden
          >
            /
          </span>

          {/* Project name + version dropdown */}
          <div className="group flex min-w-0 items-center">
            <button
              type="button"
              className="truncate rounded-l-full py-1.5 pl-3 pr-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 group-hover:bg-gray-50 dark:text-white/80 dark:hover:bg-white/5 dark:group-hover:bg-white/3"
            >
              {project.name}
            </button>
            <button
              type="button"
              title="Versões"
              className="rounded-r-full p-1.5 text-gray-400 transition-colors hover:bg-gray-100 group-hover:bg-gray-50 dark:text-white/30 dark:hover:bg-white/5"
            >
              <ChevronDownIcon className="size-4" strokeWidth={1.6} />
            </button>
          </div>

          {/* Environment pill */}
          <span
            className={[
              "hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium sm:inline-flex",
              project.environment === "Production"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
            ].join(" ")}
          >
            {project.environment}
          </span>
        </div>

        {/* Right — theme switch, avatars, publish */}
        <div className="flex shrink-0 items-center gap-3">
          <ThemeSwitch />

          <div className="flex items-center">
            <Avatar name="jose" />
            <Avatar name="teresa" className="-translate-x-4" />
            <Avatar name="bruno" className="-translate-x-8" />
          </div>

          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-blue-500 px-4 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <GlobeIcon className="size-4" />
            Publicar
          </button>
        </div>
      </header>

      {/* ── Editor area (PageNav + Editor per page) ──────────────────────────── */}
      <ProjectEditorShell project={project} />
    </div>
  );
}
