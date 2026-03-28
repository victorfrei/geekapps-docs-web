"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Globe,
  ExternalLink,
  Clock,
  BookOpen,
  Plus,
  Users,
  GitBranch,
  CheckCircle2,
  Circle,
  Pencil,
  Check,
  Mail,
  ArrowRight,
  TrendingUp,
  FileText,
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/lib/utils";
import type { Documents } from "@/generated/prisma/client";

interface OrgOverviewProps {
  org: { id: string; name: string; slug: string; description: string };
  documents: Documents[];
  organizationId: string;
  onSelectDoc: (id: string) => void;
  pageViews: {
    date: string;
    views: number;
    visitors: number;
    searches: number;
  }[];
}

export function OrgOverview({
  org,
  documents,
  organizationId,
  onSelectDoc,
  pageViews,
}: OrgOverviewProps) {
  const sparkData = pageViews.slice(-14).map((r, i) => ({ d: i, v: r.views }));
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSent, setInviteSent] = useState(false);

  const published = documents.filter((d) => d.configPublished != null).length;
  const drafts = documents.filter((d) => d.configPublished == null).length;

  const domainMap = new Map<string, Documents[]>();
  for (const doc of documents) {
    const key = doc.domain ?? doc.subdomain ?? "ungrouped";
    if (!domainMap.has(key)) domainMap.set(key, []);
    domainMap.get(key)!.push(doc);
  }

  const handleInvite = () => {
    if (!inviteEmail) return;
    setInviteSent(true);
    setTimeout(() => {
      setInviteSent(false);
      setInviteEmail("");
    }, 2500);
  };

  const onboardingSteps = [
    { label: "Organization created", done: true },
    { label: "First document added", done: documents.length > 0 },
    { label: "Team member invited", done: false },
    { label: "First document published", done: published > 0 },
  ];
  const doneCount = onboardingSteps.filter((s) => s.done).length;
  const onboardingComplete = doneCount === onboardingSteps.length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-white/90">{org.name}</h1>
          <p className="text-xs text-white/40 mt-0.5 font-mono">{org.slug}</p>
          {org.description && (
            <p className="text-xs text-white/40 mt-1">{org.description}</p>
          )}
        </div>
        <Link
          href={`/${organizationId}/documents/new`}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 text-white rounded text-sm font-medium hover:bg-indigo-400 transition-colors self-start shrink-0"
        >
          <Plus size={13} />
          New document
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "Total Documents",
            value: documents.length,
            icon: <FileText size={13} />,
            color: "text-indigo-400",
            bg: "bg-indigo-500/10",
          },
          {
            label: "Published",
            value: published,
            icon: <Globe size={13} />,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10",
          },
          {
            label: "In Draft",
            value: drafts,
            icon: <Pencil size={13} />,
            color: "text-amber-400",
            bg: "bg-amber-500/10",
          },
          {
            label: "Total Pages",
            value: documents.reduce(
              (acc, d) => acc + ((d as any).pages?.length ?? 0),
              0,
            ),
            icon: <BookOpen size={13} />,
            color: "text-sky-400",
            bg: "bg-sky-500/10",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white/[0.04] border border-white/[0.06] rounded-lg p-4 flex items-center gap-3"
          >
            <div className={cn("shrink-0 p-2 rounded-md", stat.bg, stat.color)}>
              {stat.icon}
            </div>
            <div>
              <div className="text-xl font-bold text-white/90 leading-none">
                {stat.value}
              </div>
              <div className="text-[11px] text-white/40 mt-0.5">
                {stat.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sparkline + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-lg p-4">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold text-white/80">
              Page views — last 14 days
            </h3>
            <div className="flex items-center gap-1 text-xs text-emerald-400">
              <TrendingUp size={11} />
              <span>+18.4%</span>
            </div>
          </div>
          <p className="text-xs text-white/30 mb-3">
            Across all published documents
          </p>
          <div className="h-24">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={sparkData}
                margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="rgb(52,211,153)"
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="95%"
                      stopColor="rgb(52,211,153)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="rgb(52,211,153)"
                  strokeWidth={1.5}
                  fill="url(#areaGrad)"
                  dot={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "#1c1c1e",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 6,
                    fontSize: 11,
                    color: "rgba(255,255,255,0.75)",
                  }}
                  formatter={
                    ((v: unknown) => [`${v as number} views`, ""]) as never
                  }
                  labelFormatter={() => ""}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white/[0.04] border border-white/[0.06] rounded-lg p-4 flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-white/80">Quick actions</h3>

          <div className="space-y-1.5">
            <label className="text-xs text-white/40 flex items-center gap-1">
              <Mail size={11} /> Invite team member
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-1.5 text-sm text-white/80 placeholder:text-white/20 outline-none focus:border-white/25 transition-colors font-mono min-w-0"
                onKeyDown={(e) => e.key === "Enter" && handleInvite()}
              />
              <button
                onClick={handleInvite}
                className={cn(
                  "px-3 py-1.5 rounded text-sm font-medium transition-all shrink-0",
                  inviteSent
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-indigo-500 text-white hover:bg-indigo-400",
                )}
              >
                {inviteSent ? <Check size={13} /> : "Invite"}
              </button>
            </div>
          </div>

          <div className="border-t border-white/[0.06]" />

          <div className="space-y-0.5">
            {[
              {
                label: "Configure custom domain",
                icon: <Globe size={13} />,
                href: `/${organizationId}/settings`,
              },
              {
                label: "Manage team roles",
                icon: <Users size={13} />,
                href: `/${organizationId}/teams`,
              },
              {
                label: "View all activity",
                icon: <ArrowRight size={13} />,
                href: `/${organizationId}/activity`,
              },
            ].map((a) => (
              <Link
                key={a.label}
                href={a.href}
                className="w-full flex items-center justify-between gap-2 px-2 py-2 rounded text-sm text-white/50 hover:text-white/80 hover:bg-white/5 transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <span className="text-white/25">{a.icon}</span>
                  {a.label}
                </div>
                <ArrowRight
                  size={11}
                  className="opacity-0 group-hover:opacity-40 transition-opacity"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Onboarding */}
      {!onboardingComplete && (
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white/80">
                Getting started
              </h3>
              <p className="text-xs text-white/35 mt-0.5">
                {doneCount} of {onboardingSteps.length} steps complete
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-400 rounded-full transition-all"
                  style={{
                    width: `${(doneCount / onboardingSteps.length) * 100}%`,
                  }}
                />
              </div>
              <span className="text-xs text-white/30 font-mono">
                {Math.round((doneCount / onboardingSteps.length) * 100)}%
              </span>
            </div>
          </div>
          <div className="space-y-2">
            {onboardingSteps.map((step) => (
              <div
                key={step.label}
                className="flex items-center gap-2.5 text-sm"
              >
                {step.done ? (
                  <CheckCircle2
                    size={14}
                    className="text-emerald-400 shrink-0"
                  />
                ) : (
                  <Circle size={14} className="text-white/20 shrink-0" />
                )}
                <span
                  className={
                    step.done ? "text-white/25 line-through" : "text-white/70"
                  }
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Documents by domain */}
      {Array.from(domainMap.entries()).map(([domain, docs]) => (
        <div key={domain}>
          <div className="flex items-center gap-2 mb-3">
            <Globe size={13} className="text-white/25 shrink-0" />
            <h2 className="text-sm font-mono text-white/35 tracking-tight">
              {domain}
            </h2>
            <div className="flex-1 border-t border-white/[0.06]" />
            {domain !== "ungrouped" && (
              <a
                href={`https://${domain}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-xs text-white/25 hover:text-white/55 transition-colors font-mono shrink-0"
              >
                <ExternalLink size={11} />
                visit
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {docs.map((doc) => (
              <DocCard
                key={doc.id}
                doc={doc}
                organizationId={organizationId}
                onSelect={() => onSelectDoc(doc.id)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function DocCard({
  doc,
  organizationId,
  onSelect,
}: {
  doc: Documents;
  organizationId: string;
  onSelect: () => void;
}) {
  const isPublished = doc.configPublished != null;

  return (
    <button
      onClick={onSelect}
      className="group text-left border border-white/[0.06] rounded-lg bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/10 transition-all p-4 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-white/85 truncate">
              {doc.name}
            </span>
            <span
              className={cn(
                "text-[10px] font-semibold px-1.5 py-0.5 rounded-full border shrink-0",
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
            <p className="text-xs text-white/40 mt-1 leading-relaxed line-clamp-2">
              {doc.description}
            </p>
          )}
        </div>
        <ArrowRight
          size={13}
          className="text-white/20 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity mt-1"
        />
      </div>

      <div className="flex items-center gap-3 text-xs text-white/30 flex-wrap">
        {doc.domain && (
          <div className="flex items-center gap-1">
            <Globe size={11} />
            <span className="font-mono truncate max-w-[140px]">
              {doc.domain}
            </span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <Clock size={11} />
          <span>{new Date(doc.updatedAt).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-1">
          <GitBranch size={11} />
          <span className="font-mono">{doc.environment}</span>
        </div>
      </div>
    </button>
  );
}
