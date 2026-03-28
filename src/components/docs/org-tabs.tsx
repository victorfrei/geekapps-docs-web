"use client";

// ─── Org-level tab panels ─────────────────────────────────────────────────────

import {
  GitBranch,
  Settings,
  Shield,
  Globe,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Edit2,
  Key,
  AlertCircle,
  Zap,
  Lock,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Members, ActivityLogs } from "@/generated/prisma/client";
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
  LineChart,
  Line,
} from "recharts";

const CHART_TOOLTIP_STYLE = {
  contentStyle: {
    background: "oklch(0.13 0 0)",
    border: "1px solid oklch(0.22 0 0)",
    borderRadius: 4,
    fontSize: 10,
    color: "oklch(0.93 0 0)",
    padding: "6px 10px",
  },
  labelStyle: { color: "oklch(0.52 0 0)", marginBottom: 2 },
};

// ─── Analytics ────────────────────────────────────────────────────────────────

export function OrgAnalytics({
  pageViews,
  topPages,
  kpis,
}: {
  pageViews: {
    date: string;
    views: number;
    visitors: number;
    searches: number;
  }[];
  topPages: { doc: string; views: number }[];
  kpis: { label: string; value: string; change: string; up: boolean }[];
}) {
  const metrics = kpis;
  const weeklyData = (() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const buckets: Record<string, number> = {};
    for (const row of pageViews) {
      // date is a formatted string like "Mar 1" — parse from index position
      const idx = pageViews.indexOf(row);
      const d = new Date();
      d.setDate(d.getDate() - (pageViews.length - 1 - idx));
      const day = days[d.getDay()];
      buckets[day] = (buckets[day] ?? 0) + row.views;
    }
    return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
      day,
      views: Math.round((buckets[day] ?? 0) / 4),
    }));
  })();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-white/90">Analytics</h2>
        <p className="text-xs text-white/40 mt-0.5">
          Traffic and engagement across all your documents
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="bg-white/[0.04] border border-white/6 rounded p-4"
          >
            <div className="text-xl font-bold text-white/90">{m.value}</div>
            <div className="text-[11px] text-white/40 mt-0.5">{m.label}</div>
            <div
              className={cn(
                "flex items-center gap-1 text-[11px] font-medium mt-1.5",
                m.up ? "text-emerald-400" : "text-amber-400",
              )}
            >
              {m.up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {m.change} vs last month
            </div>
          </div>
        ))}
      </div>

      {/* Area chart — views + visitors */}
      <div className="bg-white/[0.04] border border-white/6 rounded p-4">
        <h3 className="text-xs font-semibold text-white/80 mb-1">
          Page views &amp; visitors — last 30 days
        </h3>
        <p className="text-[10px] text-white/35 mb-4">
          Daily traffic across all documents
        </p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={pageViews}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gViews" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="oklch(0.72 0.18 155)"
                    stopOpacity={0.25}
                  />
                  <stop
                    offset="95%"
                    stopColor="oklch(0.72 0.18 155)"
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id="gVisitors" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="oklch(0.60 0.12 220)"
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="95%"
                    stopColor="oklch(0.60 0.12 220)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="oklch(0.22 0 0)"
                strokeDasharray="2 4"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 9, fill: "oklch(0.52 0 0)" }}
                tickLine={false}
                axisLine={false}
                interval={Math.floor(pageViews.length / 5)}
              />
              <YAxis
                tick={{ fontSize: 9, fill: "oklch(0.52 0 0)" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                {...CHART_TOOLTIP_STYLE}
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
                stroke="oklch(0.72 0.18 155)"
                strokeWidth={1.5}
                fill="url(#gViews)"
                dot={false}
              />
              <Area
                type="monotone"
                dataKey="visitors"
                stroke="oklch(0.60 0.12 220)"
                strokeWidth={1.5}
                fill="url(#gVisitors)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-4 mt-2">
          {[
            { color: "oklch(0.72 0.18 155)", label: "Page views" },
            { color: "oklch(0.60 0.12 220)", label: "Visitors" },
          ].map((l) => (
            <div
              key={l.label}
              className="flex items-center gap-1.5 text-[10px] text-white/35"
            >
              <span
                className="w-2.5 h-0.5 rounded-full inline-block"
                style={{ background: l.color }}
              />
              {l.label}
            </div>
          ))}
        </div>
      </div>

      {/* Bar chart — weekly pattern */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white/[0.04] border border-white/6 rounded p-4">
          <h3 className="text-xs font-semibold text-white/80 mb-1">
            Views by day of week
          </h3>
          <p className="text-[10px] text-white/35 mb-4">
            Average over the last 4 weeks
          </p>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyData}
                margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="oklch(0.22 0 0)"
                  strokeDasharray="2 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 9, fill: "oklch(0.52 0 0)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 9, fill: "oklch(0.52 0 0)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  {...CHART_TOOLTIP_STYLE}
                  formatter={
                    ((v: unknown) => [
                      (v as number).toLocaleString(),
                      "Views",
                    ]) as never
                  }
                />
                <Bar
                  dataKey="views"
                  fill="oklch(0.72 0.18 155)"
                  radius={[2, 2, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top docs */}
        <div className="bg-white/4 border border-white/6 rounded p-4">
          <h3 className="text-xs font-semibold text-white/80 mb-4">
            Top documents (last 30 days)
          </h3>
          <div className="space-y-2.5">
            {topPages.map((p, i) => {
              const pct = Math.round(
                (p.views / (topPages[0]?.views || 1)) * 100,
              );
              return (
                <div key={p.doc} className="flex items-center gap-3 text-xs">
                  <span className="text-white/30 w-4 shrink-0 tabular-nums">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-white/70 truncate">{p.doc}</span>
                      <span className="text-white/40 shrink-0 font-mono">
                        {p.views.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-400 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Search trend */}
      <div className="bg-white/4 border border-white/6 rounded p-4">
        <h3 className="text-xs font-semibold text-white/80 mb-1">
          Search queries trend
        </h3>
        <p className="text-[10px] text-white/35 mb-4">
          Daily search activity across all documents
        </p>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={pageViews}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                stroke="oklch(0.22 0 0)"
                strokeDasharray="2 4"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 9, fill: "oklch(0.52 0 0)" }}
                tickLine={false}
                axisLine={false}
                interval={Math.floor(pageViews.length / 5)}
              />
              <YAxis
                tick={{ fontSize: 9, fill: "oklch(0.52 0 0)" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                {...CHART_TOOLTIP_STYLE}
                formatter={
                  ((v: unknown) => [
                    (v as number).toLocaleString(),
                    "Searches",
                  ]) as never
                }
              />
              <Line
                type="monotone"
                dataKey="searches"
                stroke="oklch(0.70 0.15 80)"
                strokeWidth={1.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ─── Teams ────────────────────────────────────────────────────────────────────

const roleColors: Record<string, string> = {
  owner: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  admin: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  editor: "text-sky-400 bg-sky-400/10 border-sky-400/20",
  viewer: "text-white/40 bg-white/5 border-white/10",
};

export function OrgTeams({ members }: { members: Members[] }) {
  const [inviteEmail, setInviteEmail] = useState("");
  const [invited, setInvited] = useState(false);

  const handleInvite = () => {
    if (!inviteEmail) return;
    setInvited(true);
    setTimeout(() => {
      setInvited(false);
      setInviteEmail("");
    }, 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-base font-semibold text-white/90">Teams</h2>
          <p className="text-xs text-white/40 mt-0.5">
            Manage members and roles across the organization
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="email@company.com"
            className="bg-black/20 border border-white/10 rounded px-3 py-1.5 text-xs font-mono text-white/70 placeholder:text-white/25 outline-none focus:border-white/25 transition-colors w-48"
            onKeyDown={(e) => e.key === "Enter" && handleInvite()}
          />
          <button
            onClick={handleInvite}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all shrink-0",
              invited
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-indigo-500 text-white hover:bg-indigo-400",
            )}
          >
            <Plus size={11} />
            {invited ? "Sent!" : "Invite"}
          </button>
        </div>
      </div>

      <div className="bg-white/3 border border-white/6 rounded overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_auto_auto] text-[11px] font-semibold uppercase tracking-widest text-white/25 border-b border-white/6 px-4 py-2 gap-4">
          <span>Member</span>
          <span className="hidden sm:block">Role</span>
          <span className="hidden sm:block">Joined</span>
          <span />
        </div>
        {members.map((m) => (
          <div
            key={m.id}
            className="grid grid-cols-[1fr_auto_auto_auto] items-center px-4 py-3 gap-4 border-b border-white/6 last:border-0 hover:bg-white/5 transition-colors text-xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-indigo-500/15 flex items-center justify-center text-[11px] font-bold text-indigo-400 shrink-0">
                {m.name[0]?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-white/80 font-medium truncate">
                  {m.name}
                </div>
                <div className="text-[10px] text-white/35 font-mono truncate">
                  {m.email}
                </div>
              </div>
            </div>
            <span
              className={cn(
                "hidden sm:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                roleColors[m.role],
              )}
            >
              {m.role}
            </span>
            <span className="hidden sm:block text-white/30 text-[11px]">
              {new Date(m.createdAt).toLocaleDateString()}
            </span>
            <button className="p-1 rounded text-white/25 hover:text-white/70 hover:bg-white/5 transition-colors">
              <Edit2 size={11} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Workflows — coming soon ───────────────────────────────────────────────────

export function OrgWorkflows() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-white/90">Workflows</h2>
        <p className="text-xs text-white/40 mt-0.5">
          Automations and triggers across the organization
        </p>
      </div>
      <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/10 rounded bg-white/2 gap-4">
        <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center">
          <Lock size={20} className="text-amber-400" />
        </div>
        <div>
          <div className="text-sm font-semibold text-white/80">Coming soon</div>
          <p className="text-xs text-white/40 mt-1 max-w-xs mx-auto">
            Workflow automation is under development. You&apos;ll be able to
            create triggers, automate publishing, and connect to external
            services.
          </p>
        </div>
        <button className="flex items-center gap-1.5 px-4 py-2 border border-white/10 rounded text-xs text-white/50 hover:border-amber-400/40 hover:text-amber-400 transition-colors">
          <Zap size={11} />
          Get notified when it launches
        </button>
      </div>
    </div>
  );
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export function OrgSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-white/90">
          Organization Settings
        </h2>
        <p className="text-xs text-white/40 mt-0.5">
          Manage your organization configuration, integrations, and billing
        </p>
      </div>

      <DarkSettingsSection
        title="General"
        icon={<Globe size={13} className="text-indigo-400" />}
      >
        <DarkSettingsField label="Organization name" value="—" />
        <DarkSettingsField label="Slug" value="—" mono />
        <DarkSettingsField label="Plan" value="Pro" highlight />
      </DarkSettingsSection>

      <DarkSettingsSection
        title="Security"
        icon={<Shield size={13} className="text-emerald-400" />}
      >
        <DarkSettingsToggle
          label="Require 2FA for all members"
          defaultChecked
        />
        <DarkSettingsToggle label="SSO / SAML" defaultChecked={false} />
        <DarkSettingsToggle
          label="Audit log retention (90 days)"
          defaultChecked
        />
      </DarkSettingsSection>

      <DarkSettingsSection
        title="API Keys"
        icon={<Key size={13} className="text-amber-400" />}
      >
        <div className="space-y-2">
          {[
            "sk-prod-••••••••••••••••••••4a2f",
            "sk-dev-••••••••••••••••••••7c1e",
          ].map((k) => (
            <div
              key={k}
              className="flex items-center justify-between gap-2 bg-black/20 border border-white/6 rounded px-3 py-2"
            >
              <span className="text-xs font-mono text-white/40">{k}</span>
              <button className="p-1 rounded text-white/30 hover:text-red-400 transition-colors">
                <Trash2 size={11} />
              </button>
            </div>
          ))}
          <button className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors mt-1">
            <Plus size={11} /> Generate new key
          </button>
        </div>
      </DarkSettingsSection>

      <DarkSettingsSection
        title="Danger Zone"
        icon={<AlertCircle size={13} className="text-red-400" />}
        danger
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="text-xs font-medium text-white/80">
              Delete organization
            </div>
            <div className="text-[11px] text-white/40 mt-0.5">
              Permanently delete this organization and all documents. This
              action cannot be undone.
            </div>
          </div>
          <button className="px-3 py-1.5 border border-red-500/30 rounded text-xs text-red-400 hover:bg-red-500/10 transition-colors shrink-0">
            Delete org
          </button>
        </div>
      </DarkSettingsSection>
    </div>
  );
}

// ─── Activity ─────────────────────────────────────────────────────────────────

export function OrgActivity({
  activity,
}: {
  activity: (ActivityLogs & { document: { name: string } | null })[];
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    [activity[0]?.id ?? ""]: true,
  });
  const toggle = (id: string) => setExpanded((p) => ({ ...p, [id]: !p[id] }));

  const statusBadge: Record<string, string> = {
    success: "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20",
    pending: "text-amber-400 bg-amber-400/10 border border-amber-400/20",
    failed: "text-red-400 bg-red-500/10 border border-red-500/20",
  };

  const relativeTime = (date: Date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-white/90">Activity</h2>
        <p className="text-xs text-white/40 mt-0.5">
          Recent changes across all documents in the organization
        </p>
      </div>
      <div className="space-y-3">
        {activity.map((item) => (
          <div
            key={item.id}
            className="border border-white/6 rounded bg-white/3 overflow-hidden"
          >
            <div
              className="flex items-start gap-3 p-4 cursor-pointer hover:bg-white/5 transition-colors"
              onClick={() => toggle(item.id)}
            >
              <div className="w-7 h-7 rounded-full bg-sky-500/15 flex items-center justify-center text-xs font-bold text-sky-400 shrink-0 mt-0.5">
                {item.memberName[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-sm font-medium text-white/85">
                    {item.memberName}
                  </span>
                  {item.document && (
                    <span className="text-[10px] font-mono text-white/35 bg-white/5 px-1.5 py-0.5 rounded">
                      {item.document.name}
                    </span>
                  )}
                  <div className="flex items-center gap-1 text-xs text-white/35">
                    <Clock size={10} />
                    {relativeTime(item.createdAt)}
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-semibold px-2 py-0.5 rounded-full ml-auto",
                      statusBadge[item.status] ?? statusBadge.success,
                    )}
                  >
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mb-1">
                  <CheckCircle2
                    size={11}
                    className="text-emerald-400 shrink-0"
                  />
                  <span className="text-xs text-white/70">{item.action}</span>
                </div>
                {item.filesChanged.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    {item.filesChanged.map((f) => (
                      <span
                        key={f}
                        className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="shrink-0 mt-0.5 text-white/30">
                {expanded[item.id] ? (
                  <ChevronUp size={13} />
                ) : (
                  <ChevronDown size={13} />
                )}
              </div>
            </div>
            {expanded[item.id] && (
              <div className="border-t border-white/6 px-4 py-3 bg-black/20 space-y-1.5 max-h-48 overflow-y-auto">
                <div className="text-[10px] uppercase tracking-widest text-white/25 font-semibold mb-2">
                  Deployment log &mdash;{" "}
                  <span className="font-mono normal-case text-white/40">
                    {item.source}
                  </span>
                </div>
                {item.log.map((entry, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-xs text-white/50"
                  >
                    <CheckCircle2
                      size={10}
                      className="text-emerald-400 mt-0.5 shrink-0"
                    />
                    <span className="font-mono">{entry}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Shared helpers ───────────────────────────────────────────────────────────

function DarkSettingsSection({
  title,
  icon,
  children,
  danger,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <div
      className={cn(
        "border rounded overflow-hidden",
        danger ? "border-red-500/20 bg-red-500/5" : "border-white/6 bg-white/2",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2 px-4 py-3 border-b",
          danger
            ? "border-red-500/20 bg-red-500/5"
            : "border-white/6 bg-black/20",
        )}
      >
        <span>{icon}</span>
        <h3 className="text-xs font-semibold text-white/70">{title}</h3>
      </div>
      <div className="p-4 space-y-4">{children}</div>
    </div>
  );
}

function DarkSettingsField({
  label,
  value,
  mono,
  highlight,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label className="text-xs text-white/40 shrink-0">{label}</label>
      <div
        className={cn(
          "border rounded px-3 py-1.5 text-xs",
          highlight
            ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-300 font-semibold"
            : mono
              ? "bg-black/20 border-white/6 font-mono text-white/40"
              : "bg-black/20 border-white/6 text-white/70",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function DarkSettingsToggle({
  label,
  defaultChecked,
}: {
  label: string;
  defaultChecked: boolean;
}) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-white/70">{label}</span>
      <button
        onClick={() => setChecked(!checked)}
        className={cn(
          "relative w-8 h-4 rounded-full transition-colors shrink-0",
          checked ? "bg-emerald-500" : "bg-white/10",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform shadow-sm",
            checked ? "translate-x-4" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}
