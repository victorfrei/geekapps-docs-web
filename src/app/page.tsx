"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import { gsap } from "gsap";
import { ArrowRightIcon, BookOpenIcon, LayersIcon, ZapIcon } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: LayersIcon,
    title: "Multi-organização",
    description:
      "Organize equipes, projetos e ambientes em uma hierarquia clara e navegável.",
  },
  {
    icon: BookOpenIcon,
    title: "Documentação viva",
    description:
      "Rotas de API editáveis inline — sem modais, sem formulários, sem fricção.",
  },
  {
    icon: ZapIcon,
    title: "Rápido por padrão",
    description:
      "Interface focada, sem ruído. Encontre e edite o que precisa em segundos.",
  },
];

export default function LandingPage() {
  useEffect(() => {
    gsap.fromTo(
      "[data-entry]",
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.65, stagger: 0.09, ease: "power3.out" },
    );
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0b] antialiased">
      {/* ── Nav ─────────────────────────────────────────────────────────────── */}
      <nav
        data-entry
        className="fixed inset-x-0 top-0 z-50 opacity-0"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/25">
            GeekApps Docs
          </span>
          <Link
            href="/organizations"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/8 bg-white/3 px-3.5 py-2 text-xs text-white/50 transition-all duration-150 hover:border-white/[0.14] hover:bg-white/6 hover:text-white/80"
          >
            Entrar
            <ArrowRightIcon className="size-3" />
          </Link>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div data-entry className="opacity-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/20">
            API Documentation
          </p>
        </div>

        <h1
          data-entry
          className="mt-6 max-w-2xl text-4xl font-light tracking-tight text-white opacity-0 sm:text-5xl lg:text-[3.5rem]"
        >
          Documentação de APIs{" "}
          <span className="text-white/25">feita para times.</span>
        </h1>

        <p
          data-entry
          className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/30 opacity-0"
        >
          Visualize, edite e compartilhe rotas de API em um único lugar. Por
          organização, por projeto, por ambiente.
        </p>

        <div data-entry className="mt-10 flex items-center gap-3 opacity-0">
          <Link
            href="/organizations"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-medium text-[#0a0a0b] transition-all duration-150 hover:bg-white/90 active:scale-[0.98]"
          >
            Acessar workspace
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        {/* subtle scroll hint */}
        <div data-entry className="absolute bottom-10 opacity-0">
          <div className="flex flex-col items-center gap-2">
            <div className="h-6 w-px bg-linear-to-b from-transparent to-white/10" />
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────────────────────── */}
      <section className="border-t border-white/4 px-6 py-28">
        <div className="mx-auto max-w-4xl">
          <div
            className="overflow-hidden rounded-2xl border border-white/6"
            style={{ background: "rgba(255,255,255,0.015)" }}
          >
            <div className="grid divide-y divide-white/5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: i * 0.1 }}
                  viewport={{ once: true, margin: "-60px" }}
                  className="flex flex-col gap-4 p-8"
                >
                  <feature.icon className="size-4 text-white/20" />
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-sm font-medium text-white">
                      {feature.title}
                    </h3>
                    <p className="text-[13px] leading-relaxed text-white/28">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/4 px-6 py-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <span className="font-mono text-[11px] text-white/15">
            GeekApps Docs
          </span>
          <span className="font-mono text-[11px] text-white/10">© 2026</span>
        </div>
      </footer>
    </div>
  );
}
