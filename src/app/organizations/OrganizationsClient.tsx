"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import {
  ArrowRightIcon,
  SearchIcon,
  PlusIcon,
  BuildingIcon,
  FileTextIcon,
  ChevronRightIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Documents, Organizations } from "@/generated/prisma/client";

type OrgWithDocs = Organizations & { documents: Documents[] };

const ORG_COLORS = [
  { bg: "bg-indigo-500/10",  icon: "text-indigo-400",  dot: "bg-indigo-400"  },
  { bg: "bg-emerald-500/10", icon: "text-emerald-400", dot: "bg-emerald-400" },
  { bg: "bg-amber-500/10",   icon: "text-amber-400",   dot: "bg-amber-400"   },
  { bg: "bg-sky-500/10",     icon: "text-sky-400",     dot: "bg-sky-400"     },
  { bg: "bg-violet-500/10",  icon: "text-violet-400",  dot: "bg-violet-400"  },
];

export function OrganizationsClient({ orgs }: { orgs: OrgWithDocs[] }) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    gsap.fromTo(
      "[data-entry]",
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: "power3.out" },
    );
  }, []);

  const filtered = orgs.filter(
    (o) =>
      o.name.toLowerCase().includes(query.toLowerCase()) ||
      o.slug.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#0a0a0b] antialiased">
      {/* Nav */}
      <nav data-entry className="opacity-0 fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/25 hover:text-white/50 transition-colors"
          >
            GeekApps Docs
          </Link>
          <Link
            href="/organizations/new"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/8 bg-white/3 px-3.5 py-2 text-xs text-white/50 transition-all hover:border-white/[0.14] hover:bg-white/6 hover:text-white/80"
          >
            <PlusIcon className="size-3" />
            Nova organização
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-3xl px-6 pt-28 pb-20">
        {/* Header */}
        <div data-entry className="opacity-0 mb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/20 mb-3">
            Workspace
          </p>
          <h1 className="text-2xl font-light tracking-tight text-white/90">
            Selecione uma organização
          </h1>
          <p className="mt-1.5 text-sm text-white/35">
            {orgs.length} {orgs.length === 1 ? "organização" : "organizações"} disponíveis
          </p>
        </div>

        {/* Search */}
        <div data-entry className="opacity-0 mb-6">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-white/25 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar organização..."
              className="w-full bg-white/[0.03] border border-white/6 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white/70 placeholder:text-white/20 outline-none focus:border-white/20 focus:bg-white/[0.05] transition-all font-mono"
            />
          </div>
        </div>

        {/* Org list */}
        <div data-entry className="opacity-0 space-y-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/8 rounded-xl">
              <BuildingIcon className="size-8 text-white/10 mb-3" />
              <p className="text-sm text-white/30">Nenhuma organização encontrada</p>
            </div>
          ) : (
            filtered.map((org, i) => {
              const color = ORG_COLORS[i % ORG_COLORS.length];
              const published = org.documents.filter((d) => d.configPublished != null).length;
              return (
                <Link
                  key={org.id}
                  href={`/${org.id}`}
                  className="group flex items-center gap-4 p-4 rounded-xl border border-white/6 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 transition-all"
                >
                  {/* Icon */}
                  <div className={cn("shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold", color.bg, color.icon)}>
                    {org.name[0]?.toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white/85 truncate">
                        {org.name}
                      </span>
                      <span className="font-mono text-[10px] text-white/25 shrink-0">
                        {org.slug}
                      </span>
                    </div>
                    {org.description && (
                      <p className="text-xs text-white/35 mt-0.5 truncate">
                        {org.description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="flex items-center gap-1 text-[11px] text-white/25">
                        <FileTextIcon className="size-3" />
                        {org.documents.length} {org.documents.length === 1 ? "documento" : "documentos"}
                      </span>
                      {published > 0 && (
                        <span className="flex items-center gap-1 text-[11px] text-emerald-400/70">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/60 inline-block" />
                          {published} publicado{published > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Arrow */}
                  <ChevronRightIcon className="size-4 text-white/15 shrink-0 group-hover:text-white/40 group-hover:translate-x-0.5 transition-all" />
                </Link>
              );
            })
          )}
        </div>

        {/* Create new */}
        <div data-entry className="opacity-0 mt-4">
          <Link
            href="/organizations/new"
            className="group flex items-center gap-4 p-4 rounded-xl border border-dashed border-white/8 hover:border-white/15 hover:bg-white/[0.02] transition-all"
          >
            <div className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center bg-white/4 border border-white/8 group-hover:border-white/15 transition-colors">
              <PlusIcon className="size-4 text-white/30 group-hover:text-white/60 transition-colors" />
            </div>
            <span className="text-sm text-white/30 group-hover:text-white/60 transition-colors">
              Criar nova organização
            </span>
          </Link>
        </div>
      </main>
    </div>
  );
}
