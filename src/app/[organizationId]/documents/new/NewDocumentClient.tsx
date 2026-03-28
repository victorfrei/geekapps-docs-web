"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import {
  ArrowLeftIcon,
  FileTextIcon,
  CheckIcon,
  LoaderIcon,
  GlobeIcon,
  FlaskConicalIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createDocument } from "@/lib/actions/documents";

function toSubdomain(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

type Org = { id: string; name: string; slug: string };

export function NewDocumentClient({ org }: { org: Org }) {
  const [name, setName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [subdomainTouched, setSubdomainTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [environment, setEnvironment] = useState<"Sandbox" | "Production">("Sandbox");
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

  useEffect(() => {
    if (!subdomainTouched) setSubdomain(toSubdomain(name));
  }, [name, subdomainTouched]);

  const subdomainValid = subdomain === "" || /^[a-z0-9-]+$/.test(subdomain);
  const canSubmit = name.trim().length > 0 && subdomainValid && !isPending;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(formRef.current!);
    fd.set("organizationId", org.id);
    startTransition(async () => {
      try {
        await createDocument(fd);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao criar documento");
      }
    });
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] antialiased">
      {/* Nav */}
      <nav data-entry className="opacity-0 fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-6 py-5">
          <Link
            href={`/${org.id}`}
            className="inline-flex items-center gap-1.5 text-xs text-white/35 hover:text-white/70 transition-colors font-mono"
          >
            <ArrowLeftIcon className="size-3" />
            {org.slug}
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-lg px-6 pt-28 pb-20">
        {/* Header */}
        <div data-entry className="opacity-0 mb-10">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-5">
            <FileTextIcon className="size-4 text-indigo-400" />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/20 mb-2">
            Novo documento
          </p>
          <h1 className="text-2xl font-light tracking-tight text-white/90">
            Configure seu documento
          </h1>
          <p className="mt-1.5 text-sm text-white/35">
            Um documento agrupa páginas, navegação e configurações de publicação.
          </p>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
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
              placeholder="Ex: Platform Docs"
              autoFocus
              className="w-full bg-white/[0.03] border border-white/8 rounded-lg px-4 py-3 text-sm text-white/85 placeholder:text-white/20 outline-none focus:border-white/20 focus:bg-white/[0.05] transition-all"
            />
          </div>

          {/* Description */}
          <div data-entry className="opacity-0 space-y-1.5">
            <label className="font-mono text-[11px] uppercase tracking-widest text-white/30">
              Descrição{" "}
              <span className="normal-case tracking-normal text-white/20">(opcional)</span>
            </label>
            <textarea
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o propósito deste documento..."
              rows={2}
              className="w-full bg-white/[0.03] border border-white/8 rounded-lg px-4 py-3 text-sm text-white/85 placeholder:text-white/20 outline-none focus:border-white/20 focus:bg-white/[0.05] transition-all resize-none"
            />
          </div>

          {/* Environment */}
          <div data-entry className="opacity-0 space-y-1.5">
            <label className="font-mono text-[11px] uppercase tracking-widest text-white/30">
              Ambiente
            </label>
            <input type="hidden" name="environment" value={environment} />
            <div className="grid grid-cols-2 gap-2">
              {(["Sandbox", "Production"] as const).map((env) => {
                const active = environment === env;
                return (
                  <button
                    key={env}
                    type="button"
                    onClick={() => setEnvironment(env)}
                    className={cn(
                      "flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm transition-all text-left",
                      active
                        ? env === "Production"
                          ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400"
                          : "border-indigo-500/30 bg-indigo-500/5 text-indigo-400"
                        : "border-white/8 bg-white/[0.02] text-white/40 hover:border-white/15 hover:text-white/60",
                    )}
                  >
                    {env === "Production" ? (
                      <GlobeIcon className="size-3.5 shrink-0" />
                    ) : (
                      <FlaskConicalIcon className="size-3.5 shrink-0" />
                    )}
                    <div>
                      <div className="font-medium text-xs">{env}</div>
                      <div className={cn("text-[10px] font-mono mt-0.5", active ? "opacity-70" : "text-white/20")}>
                        {env === "Production" ? "público" : "teste"}
                      </div>
                    </div>
                    {active && <CheckIcon className="size-3 ml-auto shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subdomain */}
          <div data-entry className="opacity-0 space-y-1.5">
            <label className="font-mono text-[11px] uppercase tracking-widest text-white/30">
              Subdomínio{" "}
              <span className="normal-case tracking-normal text-white/20">(opcional)</span>
            </label>
            <div className="flex items-center">
              <div className="relative flex-1">
                <input
                  name="subdomain"
                  type="text"
                  value={subdomain}
                  onChange={(e) => {
                    setSubdomainTouched(true);
                    setSubdomain(toSubdomain(e.target.value));
                  }}
                  placeholder="platform-docs"
                  className={cn(
                    "w-full bg-white/[0.03] border rounded-l-lg px-4 py-3 pr-9 text-sm font-mono placeholder:text-white/20 outline-none transition-all",
                    subdomain.length > 0 && !subdomainValid
                      ? "border-red-500/30 text-white/85 focus:border-red-500/50"
                      : "border-white/8 text-white/85 focus:border-white/20 focus:bg-white/[0.05]",
                  )}
                />
                {subdomain.length > 0 && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {subdomainValid ? (
                      <CheckIcon className="size-3.5 text-emerald-400" />
                    ) : (
                      <span className="text-[10px] text-red-400">inválido</span>
                    )}
                  </div>
                )}
              </div>
              <div className="px-3 py-3 bg-white/[0.02] border border-l-0 border-white/8 rounded-r-lg text-xs font-mono text-white/25 shrink-0">
                .geekapps.dev
              </div>
            </div>
            <p className="text-[11px] text-white/25 font-mono">
              Deixe em branco para definir depois
            </p>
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
                "Criar documento"
              )}
            </button>
            <Link
              href={`/${org.id}`}
              className="px-5 py-2.5 rounded-lg text-sm text-white/40 hover:text-white/70 transition-colors"
            >
              Cancelar
            </Link>
          </div>
        </form>

        {/* Preview */}
        {name && (
          <div data-entry className="opacity-0 mt-10 pt-8 border-t border-white/6">
            <p className="font-mono text-[11px] uppercase tracking-widest text-white/20 mb-3">
              Preview
            </p>
            <div className="flex items-center gap-3 p-4 rounded-xl border border-white/6 bg-white/[0.02]">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0">
                <FileTextIcon className="size-4 text-indigo-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-white/80 truncate">{name}</span>
                  <span className={cn(
                    "text-[10px] font-semibold px-1.5 py-0.5 rounded-full border shrink-0",
                    environment === "Production"
                      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                      : "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
                  )}>
                    {environment}
                  </span>
                </div>
                {subdomain && (
                  <div className="text-[11px] font-mono text-white/30 mt-0.5">
                    {subdomain}.geekapps.dev
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
