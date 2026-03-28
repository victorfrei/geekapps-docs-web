"use client";

import {
  BookOpen,
  GitBranch,
  Clock,
  ExternalLink,
  Pencil,
  Globe,
  Shield,
  AlertCircle,
  Lock,
  Zap,
  TrendingUp,
  TrendingDown,
  Eye,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Documents, Pages } from "@/generated/prisma/client";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const TOOLTIP = {
  contentStyle: {
    background: "#1c1c1e",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 6,
    fontSize: 11,
    color: "rgba(255,255,255,0.75)",
    padding: "6px 10px",
  },
};

// ─── DocHeader ────────────────────────────────────────────────────────────────

export function DocHeader({
  doc,
  organizationId,
  onEdit,
}: {
  doc: Documents;
  organizationId: string;
  onEdit: () => void;
}) {
  const isPublished = doc.configPublished != null;
  const liveUrl = doc.domain
    ? `https://${doc.domain}`
    : doc.subdomain
      ? `https://${doc.subdomain}`
      : null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06] mb-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-lg font-semibold text-white/90">{doc.name}</h1>
          <span
            className={cn(
              "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
              isPublished
                ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                : "text-amber-400 bg-amber-500/10 border-amber-500/20",
            )}
          >
            <span
              className={cn(
                "inline-block w-1.5 h-1.5 rounded-full mr-1",
                isPublished ? "bg-emerald-400" : "bg-amber-400",
              )}
            />
            {isPublished ? "published" : "draft"}
          </span>
        </div>
        {doc.description && (
          <p className="text-sm text-white/40 mt-1">{doc.description}</p>
        )}
        <div className="flex items-center gap-3 mt-1.5 text-xs text-white/35 flex-wrap">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-white/50 hover:text-white/80 font-mono transition-colors"
            >
              <Globe size={11} />
              {liveUrl.replace("https://", "")}
            </a>
          )}
          <div className="flex items-center gap-1">
            <GitBranch size={11} />
            <span className="font-mono">{doc.environment}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={11} />
            Updated {new Date(doc.updatedAt).toLocaleDateString()}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 self-start shrink-0">
        <Link
          href={`/preview/${organizationId}/${doc.id}`}
          target="_blank"
          className="flex items-center gap-1.5 px-3 py-1.5 border border-white/10 rounded text-sm font-medium text-white/50 hover:text-white/80 hover:border-white/20 transition-colors"
        >
          <Eye size={13} />
          Preview
        </Link>
        <Link
          href={`/${organizationId}/documents/${doc.id}`}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 text-white rounded text-sm font-medium hover:bg-indigo-400 transition-colors"
        >
          <Pencil size={13} />
          Edit
        </Link>
      </div>
    </div>
  );
}

// ─── DocPages ─────────────────────────────────────────────────────────────────

export function DocPages({ doc }: { doc: Documents & { pages?: Pages[] } }) {
  const pages = doc.pages ?? [];
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-white/80">Pages</h2>
        <p className="text-xs text-white/35 mt-0.5">
          {pages.length} pages in this document
        </p>
      </div>
      <div className="border border-white/[0.06] rounded-lg overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_auto] text-xs font-semibold uppercase tracking-widest text-white/25 border-b border-white/[0.06] px-4 py-2.5 gap-4">
          <span>Page</span>
          <span className="hidden sm:block">Slug</span>
          <span>Updated</span>
        </div>
        {pages.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-white/30">
            No pages yet.
          </div>
        )}
        {pages.map((page) => (
          <div
            key={page.id}
            className="group grid grid-cols-[1fr_auto_auto] items-center px-4 py-3 gap-4 border-b border-white/[0.06] last:border-0 hover:bg-white/[0.03] transition-colors text-sm cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen size={13} className="text-white/35 shrink-0" />
              <span className="text-white/80 font-medium truncate">
                {page.title}
              </span>
              <ExternalLink
                size={11}
                className="text-white/20 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-1"
              />
            </div>
            <span className="hidden sm:block text-xs font-mono text-white/30 shrink-0">
              /{page.slug}
            </span>
            <div className="flex items-center gap-1 text-xs text-white/30 shrink-0">
              <Clock size={10} />
              {new Date(page.updatedAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── DocAnalytics ─────────────────────────────────────────────────────────────

export function DocAnalytics({
  doc,
}: {
  doc: Documents & { pages?: Pages[] };
}) {
  const pages = doc.pages ?? [];
  const metrics = [
    { label: "Page Views (30d)", value: "24,381", change: "+9.2%", up: true },
    { label: "Unique Visitors", value: "7,102", change: "+5.1%", up: true },
    { label: "Avg. Time on Page", value: "4m 11s", change: "+0.8%", up: true },
    { label: "Bounce Rate", value: "34.2%", change: "-2.1%", up: true },
  ];
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return {
      date: d.toLocaleDateString("en", { month: "short", day: "numeric" }),
      views: Math.floor(500 + Math.random() * 800 + i * 15),
      visitors: Math.floor(120 + Math.random() * 200 + i * 4),
    };
  });
  const pageViews = pages.slice(0, 6).map((p, i) => ({
    name: p.title.length > 16 ? p.title.slice(0, 14) + "…" : p.title,
    views: Math.floor(8000 / (i + 1) + Math.random() * 1000),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-sm font-semibold text-white/80">Analytics</h2>
        <p className="text-xs text-white/35 mt-0.5">Traffic for {doc.name}</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="bg-white/[0.04] border border-white/[0.06] rounded-lg p-4"
          >
            <div className="text-xl font-bold text-white/90">{m.value}</div>
            <div className="text-xs text-white/35 mt-0.5">{m.label}</div>
            <div
              className={cn(
                "flex items-center gap-1 text-xs font-medium mt-1.5",
                m.up ? "text-white/55" : "text-white/35",
              )}
            >
              {m.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {m.change}
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white/[0.04] border border-white/[0.06] rounded-lg p-4">
        <h3 className="text-sm font-semibold text-white/80 mb-1">
          Views &amp; visitors — last 30 days
        </h3>
        <p className="text-xs text-white/30 mb-4">
          Daily traffic for {doc.name}
        </p>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={last30}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="dViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="rgba(255,255,255,0.25)" />
                  <stop offset="95%" stopColor="rgba(255,255,255,0)" />
                </linearGradient>
                <linearGradient id="dVisitors" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="rgba(255,255,255,0.12)" />
                  <stop offset="95%" stopColor="rgba(255,255,255,0)" />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="rgba(255,255,255,0.05)"
                strokeDasharray="2 4"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: "rgba(255,255,255,0.25)" }}
                tickLine={false}
                axisLine={false}
                interval={Math.floor(last30.length / 5)}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "rgba(255,255,255,0.25)" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                {...TOOLTIP}
                formatter={
                  ((v: unknown, name: unknown) => [
                    (v as number).toLocaleString(),
                    (name as string) === "views" ? "Views" : "Visitors",
                  ]) as never
                }
              />
              <Area
                type="monotone"
                dataKey="views"
                stroke="rgba(255,255,255,0.4)"
                strokeWidth={1.5}
                fill="url(#dViews)"
                dot={false}
              />
              <Area
                type="monotone"
                dataKey="visitors"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth={1.5}
                fill="url(#dVisitors)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      {pageViews.length > 0 && (
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-lg p-4">
          <h3 className="text-sm font-semibold text-white/80 mb-1">
            Views by page
          </h3>
          <p className="text-xs text-white/30 mb-4">Last 30 days</p>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pageViews}
                margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                layout="vertical"
              >
                <CartesianGrid
                  stroke="rgba(255,255,255,0.05)"
                  strokeDasharray="2 4"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10, fill: "rgba(255,255,255,0.25)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  tick={{ fontSize: 10, fill: "rgba(255,255,255,0.25)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  {...TOOLTIP}
                  formatter={
                    ((v: unknown) => [
                      (v as number).toLocaleString(),
                      "Views",
                    ]) as never
                  }
                />
                <Bar
                  dataKey="views"
                  fill="rgba(255,255,255,0.2)"
                  radius={[0, 2, 2, 0]}
                  maxBarSize={14}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DocWorkflows ─────────────────────────────────────────────────────────────

export function DocWorkflows({ doc }: { doc: Documents }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-white/80">Workflows</h2>
        <p className="text-xs text-white/35 mt-0.5">
          Automations scoped to {doc.name}
        </p>
      </div>
      <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/10 rounded-lg gap-4">
        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
          <Lock size={22} className="text-white/25" />
        </div>
        <div>
          <div className="text-sm font-semibold text-white/70">Coming soon</div>
          <p className="text-xs text-white/35 mt-1 max-w-xs mx-auto">
            Per-document workflow automation is under development. Trigger
            publishing, notifications, and re-indexing automatically.
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-4 py-2 border border-white/10 rounded text-sm text-white/40 hover:text-white/70 hover:border-white/20 transition-colors">
          <Zap size={13} />
          Get notified when it launches
        </button>
      </div>
    </div>
  );
}

// ─── DocSettings ──────────────────────────────────────────────────────────────

export function DocSettings({ doc }: { doc: Documents }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-sm font-semibold text-white/80">
          Document Settings
        </h2>
        <p className="text-xs text-white/35 mt-0.5">Configure {doc.name}</p>
      </div>
      <Section title="General" icon={<Globe size={14} />}>
        <Field label="Name" value={doc.name} mono={false} />
        <Field label="Environment" value={doc.environment} mono />
        {doc.domain && <Field label="Domain" value={doc.domain} mono />}
        {doc.subdomain && (
          <Field label="Subdomain" value={doc.subdomain} mono />
        )}
      </Section>
      <Section title="Visibility & Access" icon={<Shield size={14} />}>
        <Toggle
          label="Publicly accessible"
          defaultChecked={doc.configPublished != null}
        />
        <Toggle label="Password protection" defaultChecked={false} />
        <Toggle
          label="Search engine indexing"
          defaultChecked={doc.configPublished != null}
        />
      </Section>
      <Section
        title="Danger Zone"
        icon={<AlertCircle size={14} className="text-red-400/70" />}
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="text-sm font-medium text-white/75">
              Delete document
            </div>
            <div className="text-xs text-white/35 mt-0.5">
              Permanently remove this document and all its pages. This action
              cannot be undone.
            </div>
          </div>
          <button className="px-3 py-1.5 border border-red-500/30 rounded text-sm text-red-400/70 hover:bg-red-500/10 transition-colors shrink-0">
            Delete document
          </button>
        </div>
      </Section>
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-white/[0.06] rounded-lg overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-white/[0.02]">
        <span className="text-white/30">{icon}</span>
        <h3 className="text-sm font-semibold text-white/70">{title}</h3>
      </div>
      <div className="p-4 space-y-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label className="text-sm text-white/40 shrink-0">{label}</label>
      <div
        className={cn(
          "bg-white/5 border border-white/[0.06] rounded px-3 py-1.5 text-sm",
          mono ? "font-mono text-white/45" : "text-white/75",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function Toggle({
  label,
  defaultChecked,
}: {
  label: string;
  defaultChecked: boolean;
}) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-white/70">{label}</span>
      <button
        onClick={() => setChecked(!checked)}
        className={cn(
          "relative w-9 h-5 rounded-full transition-colors shrink-0",
          checked ? "bg-white/30" : "bg-white/10",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow-sm",
            checked ? "translate-x-4" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}
