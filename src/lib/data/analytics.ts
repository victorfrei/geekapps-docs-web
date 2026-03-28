import { prisma } from "@/lib/prisma";

// Last N days of aggregated views across all documents in an org
export async function getOrgPageViews(organizationId: string, days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const rows = await prisma.pageViews.findMany({
    where: {
      document: { organizationId },
      date: { gte: since },
    },
    orderBy: { date: "asc" },
  });

  // Aggregate by date
  const byDate = new Map<
    string,
    { views: number; visitors: number; searches: number }
  >();
  for (const row of rows) {
    const key = row.date.toISOString().slice(0, 10);
    const existing = byDate.get(key) ?? { views: 0, visitors: 0, searches: 0 };
    byDate.set(key, {
      views: existing.views + row.views,
      visitors: existing.visitors + row.visitors,
      searches: existing.searches + row.searches,
    });
  }

  // Fill gaps so chart has a point for every day
  const result: {
    date: string;
    views: number;
    visitors: number;
    searches: number;
  }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en", {
      month: "short",
      day: "numeric",
    });
    const entry = byDate.get(key) ?? { views: 0, visitors: 0, searches: 0 };
    result.push({ date: label, ...entry });
  }
  return result;
}

// Top pages by total views across all time for an org
export async function getTopPages(organizationId: string, limit = 5) {
  const rows = await prisma.pageViews.groupBy({
    by: ["documentId"],
    where: { document: { organizationId } },
    _sum: { views: true },
    orderBy: { _sum: { views: "desc" } },
    take: limit,
  });

  const docIds = rows.map((r) => r.documentId);
  const docs = await prisma.documents.findMany({
    where: { id: { in: docIds } },
    select: { id: true, name: true },
  });
  const docMap = new Map(docs.map((d) => [d.id, d.name]));

  return rows.map((r) => ({
    doc: docMap.get(r.documentId) ?? "—",
    views: r._sum.views ?? 0,
  }));
}

// KPI totals for an org (last 30 days vs previous 30 days)
export async function getOrgAnalyticsKpis(organizationId: string) {
  const now = new Date();
  const p30Start = new Date(now);
  p30Start.setDate(p30Start.getDate() - 59);
  p30Start.setHours(0, 0, 0, 0);
  const cur30Start = new Date(now);
  cur30Start.setDate(cur30Start.getDate() - 29);
  cur30Start.setHours(0, 0, 0, 0);

  const [prev, curr] = await Promise.all([
    prisma.pageViews.aggregate({
      where: {
        document: { organizationId },
        date: { gte: p30Start, lt: cur30Start },
      },
      _sum: { views: true, visitors: true, searches: true },
    }),
    prisma.pageViews.aggregate({
      where: { document: { organizationId }, date: { gte: cur30Start } },
      _sum: { views: true, visitors: true, searches: true },
    }),
  ]);

  const pct = (cur: number, pre: number) => {
    if (pre === 0) return cur > 0 ? "+100%" : "0%";
    const d = ((cur - pre) / pre) * 100;
    return (d >= 0 ? "+" : "") + d.toFixed(1) + "%";
  };

  const cv = curr._sum.views ?? 0;
  const pv = prev._sum.views ?? 0;
  const cvis = curr._sum.visitors ?? 0;
  const pvis = prev._sum.visitors ?? 0;
  const cs = curr._sum.searches ?? 0;
  const ps = prev._sum.searches ?? 0;

  return [
    {
      label: "Total Page Views",
      value: cv.toLocaleString(),
      change: pct(cv, pv),
      up: cv >= pv,
    },
    {
      label: "Unique Visitors",
      value: cvis.toLocaleString(),
      change: pct(cvis, pvis),
      up: cvis >= pvis,
    },
    {
      label: "Search Queries",
      value: cs.toLocaleString(),
      change: pct(cs, ps),
      up: cs >= ps,
    },
  ];
}
