"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ArrowLeftIcon, BuildingIcon, CheckIcon, LoaderIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { createOrganization } from "@/lib/actions/organizations";

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function NewOrganizationClient() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    gsap.fromTo(
      "[data-entry]",
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: "power3.out" },
    );
  }, []);

  // Auto-derive slug from name unless user has manually edited it
  useEffect(() => {
    if (!slugTouched) setSlug(toSlug(name));
  }, [name, slugTouched]);

  const slugValid = /^[a-z0-9-]+$/.test(slug) && slug.length > 0;
  const canSubmit = name.trim().length > 0 && slugValid && !isPending;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(formRef.current!);
    startTransition(async () => {
      try {
        await createOrganization(fd);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao criar organização");
      }
    });
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] antialiased">
      {/* Nav */}
      <nav data-entry className="opacity-0 fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-3xl items-center px-6 py-5">
          <Link
            href="/organizations"
            className="inline-flex items-center gap-1.5 text-xs text-white/35 hover:text-white/70 transition-colors font-mono"
          >
            <ArrowLeftIcon className="size-3" />
            Organizações
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-lg px-6 pt-28 pb-20">
        {/* Header */}
        <div data-entry className="opacity-0 mb-10">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-5">
            <BuildingIcon className="size-4 text-indigo-400" />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/20 mb-2">
            Nova organização
          </p>
          <h1 className="text-2xl font-light tracking-tight text-white/90">
            Configure seu workspace
          </h1>
          <p className="mt-1.5 text-sm text-white/35">
            Uma organização agrupa documentos, membros e configurações.
          </p>
        </div>

        {/* Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          {/* Name */}
          <div data-entry className="opacity-0 space-y-1.5">
            <label className="font-mono text-[11px] uppercase tracking-widest text-white/30">
              Nome
            </label>
            <input
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Acme Corp"
              autoFocus
              className="w-full bg-white/[0.03] border border-white/8 rounded-lg px-4 py-3 text-sm text-white/85 placeholder:text-white/20 outline-none focus:border-white/20 focus:bg-white/[0.05] transition-all"
            />
          </div>

          {/* Slug */}
          <div data-entry className="opacity-0 space-y-1.5">
            <label className="font-mono text-[11px] uppercase tracking-widest text-white/30">
              Slug
            </label>
            <div className="relative">
              <input
                name="slug"
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(toSlug(e.target.value));
                }}
                placeholder="acme-corp"
                className={cn(
                  "w-full bg-white/[0.03] border rounded-lg px-4 py-3 pr-9 text-sm font-mono placeholder:text-white/20 outline-none transition-all",
                  slug.length > 0
                    ? slugValid
                      ? "border-emerald-500/30 text-white/85 focus:border-emerald-500/50"
                      : "border-red-500/30 text-white/85 focus:border-red-500/50"
                    : "border-white/8 text-white/85 focus:border-white/20 focus:bg-white/[0.05]",
                )}
              />
              {slug.length > 0 && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {slugValid ? (
                    <CheckIcon className="size-3.5 text-emerald-400" />
                  ) : (
                    <span className="text-[10px] text-red-400">inválido</span>
                  )}
                </div>
              )}
            </div>
            <p className="text-[11px] text-white/25 font-mono">
              Apenas letras minúsculas, números e hífens
            </p>
          </div>

          {/* Description */}
          <div data-entry className="opacity-0 space-y-1.5">
            <label className="font-mono text-[11px] uppercase tracking-widest text-white/30">
              Descrição{" "}
              <span className="normal-case tracking-normal text-white/20">
                (opcional)
              </span>
            </label>
            <textarea
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o propósito desta organização..."
              rows={3}
              className="w-full bg-white/[0.03] border border-white/8 rounded-lg px-4 py-3 text-sm text-white/85 placeholder:text-white/20 outline-none focus:border-white/20 focus:bg-white/[0.05] transition-all resize-none"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-xs text-red-400">
              {error}
            </div>
          )}

          {/* Actions */}
          <div data-entry className="opacity-0 flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={!canSubmit}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all",
                canSubmit
                  ? "bg-indigo-500 text-white hover:bg-indigo-400 active:scale-[0.98]"
                  : "bg-white/5 text-white/25 cursor-not-allowed",
              )}
            >
              {isPending ? (
                <>
                  <LoaderIcon className="size-3.5 animate-spin" />
                  Criando...
                </>
              ) : (
                "Criar organização"
              )}
            </button>
            <Link
              href="/organizations"
              className="px-5 py-2.5 rounded-lg text-sm text-white/40 hover:text-white/70 transition-colors"
            >
              Cancelar
            </Link>
          </div>
        </form>

        {/* Preview card */}
        {name && (
          <div data-entry className="opacity-0 mt-10 pt-8 border-t border-white/6">
            <p className="font-mono text-[11px] uppercase tracking-widest text-white/20 mb-3">
              Preview
            </p>
            <div className="flex items-center gap-3 p-4 rounded-xl border border-white/6 bg-white/[0.02]">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center text-sm font-bold text-indigo-400 shrink-0">
                {name[0]?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white/80 truncate">{name}</div>
                <div className="text-[11px] font-mono text-white/30 mt-0.5">{slug || "—"}</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
