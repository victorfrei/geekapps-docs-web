// ─── Data model for the documentation management platform ───────────────────

export type DocStatus = "published" | "draft" | "archived";

export interface Page {
  id: string;
  title: string;
  slug: string;
  updatedAt: string;
  author: string;
  wordCount: number;
}

export interface Document {
  id: string;
  title: string;
  description: string;
  slug: string;
  domain: string;
  subdomain?: string;
  status: DocStatus;
  updatedAt: string;
  author: string;
  authorInitial: string;
  pageCount: number;
  pages: Page[];
  tags: string[];
  liveUrl: string;
  branch: string;
  repo: string;
}

export interface DomainGroup {
  domain: string;
  subdomains: SubdomainGroup[];
  docs: Document[];
}

export interface SubdomainGroup {
  subdomain: string;
  docs: Document[];
}

export interface OrgMember {
  id: string;
  name: string;
  initial: string;
  role: "owner" | "admin" | "editor" | "viewer";
  email: string;
  joinedAt: string;
}

export const ORG = {
  name: "GeekappsOrg",
  slug: "geekapps-d93f3130",
  plan: "Pro",
  members: 6,
};

export const MEMBERS: OrgMember[] = [
  {
    id: "1",
    name: "Victor Freire",
    initial: "V",
    role: "owner",
    email: "victor@geekapps.io",
    joinedAt: "Jan 2024",
  },
  {
    id: "2",
    name: "Sarah Kim",
    initial: "S",
    role: "admin",
    email: "sarah@geekapps.io",
    joinedAt: "Feb 2024",
  },
  {
    id: "3",
    name: "Marcus Chen",
    initial: "M",
    role: "editor",
    email: "marcus@geekapps.io",
    joinedAt: "Mar 2024",
  },
  {
    id: "4",
    name: "Lena Müller",
    initial: "L",
    role: "editor",
    email: "lena@geekapps.io",
    joinedAt: "Apr 2024",
  },
  {
    id: "5",
    name: "Tom Nguyen",
    initial: "T",
    role: "viewer",
    email: "tom@geekapps.io",
    joinedAt: "May 2024",
  },
  {
    id: "6",
    name: "Ana Lima",
    initial: "A",
    role: "viewer",
    email: "ana@geekapps.io",
    joinedAt: "Jun 2024",
  },
];

export const DOCUMENTS: Document[] = [
  {
    id: "doc-1",
    title: "Platform Docs",
    description:
      "Main product documentation covering all features, APIs, and integration guides for the platform.",
    slug: "platform-docs",
    domain: "docs.geekapps.io",
    status: "published",
    updatedAt: "8 hours ago",
    author: "Victor Freire",
    authorInitial: "V",
    pageCount: 48,
    liveUrl: "https://docs.geekapps.io",
    branch: "main",
    repo: "geekapps/platform-docs",
    tags: ["platform", "api", "guides"],
    pages: [
      {
        id: "p1",
        title: "Introduction",
        slug: "introduction",
        updatedAt: "8 hours ago",
        author: "Victor Freire",
        wordCount: 842,
      },
      {
        id: "p2",
        title: "Quickstart",
        slug: "quickstart",
        updatedAt: "1 day ago",
        author: "Sarah Kim",
        wordCount: 1203,
      },
      {
        id: "p3",
        title: "Authentication",
        slug: "authentication",
        updatedAt: "2 days ago",
        author: "Marcus Chen",
        wordCount: 976,
      },
      {
        id: "p4",
        title: "API Reference",
        slug: "api-reference",
        updatedAt: "3 days ago",
        author: "Victor Freire",
        wordCount: 2841,
      },
      {
        id: "p5",
        title: "Deployment",
        slug: "deployment",
        updatedAt: "1 week ago",
        author: "Sarah Kim",
        wordCount: 1567,
      },
      {
        id: "p6",
        title: "Webhooks",
        slug: "webhooks",
        updatedAt: "2 weeks ago",
        author: "Marcus Chen",
        wordCount: 730,
      },
    ],
  },
  {
    id: "doc-2",
    title: "Internal Engineering Wiki",
    description:
      "Internal engineering handbook covering architecture decisions, runbooks, and onboarding resources.",
    slug: "engineering-wiki",
    domain: "docs.geekapps.io",
    subdomain: "internal",
    status: "published",
    updatedAt: "2 days ago",
    author: "Sarah Kim",
    authorInitial: "S",
    pageCount: 31,
    liveUrl: "https://internal.docs.geekapps.io",
    branch: "main",
    repo: "geekapps/engineering-wiki",
    tags: ["internal", "engineering", "runbooks"],
    pages: [
      {
        id: "p7",
        title: "Architecture Overview",
        slug: "architecture",
        updatedAt: "2 days ago",
        author: "Sarah Kim",
        wordCount: 1950,
      },
      {
        id: "p8",
        title: "Runbook: Incidents",
        slug: "runbook-incidents",
        updatedAt: "5 days ago",
        author: "Marcus Chen",
        wordCount: 880,
      },
      {
        id: "p9",
        title: "Onboarding Checklist",
        slug: "onboarding",
        updatedAt: "1 week ago",
        author: "Victor Freire",
        wordCount: 620,
      },
      {
        id: "p10",
        title: "Tech Radar",
        slug: "tech-radar",
        updatedAt: "2 weeks ago",
        author: "Lena Müller",
        wordCount: 1120,
      },
    ],
  },
  {
    id: "doc-3",
    title: "Mobile SDK Docs",
    description:
      "Documentation for the iOS and Android SDKs including setup, authentication, and component references.",
    slug: "mobile-sdk",
    domain: "sdk.geekapps.io",
    status: "draft",
    updatedAt: "5 days ago",
    author: "Marcus Chen",
    authorInitial: "M",
    pageCount: 18,
    liveUrl: "https://sdk.geekapps.io",
    branch: "dev",
    repo: "geekapps/mobile-sdk-docs",
    tags: ["mobile", "ios", "android", "sdk"],
    pages: [
      {
        id: "p11",
        title: "iOS Setup",
        slug: "ios-setup",
        updatedAt: "5 days ago",
        author: "Marcus Chen",
        wordCount: 1100,
      },
      {
        id: "p12",
        title: "Android Setup",
        slug: "android-setup",
        updatedAt: "6 days ago",
        author: "Marcus Chen",
        wordCount: 1050,
      },
      {
        id: "p13",
        title: "Authentication",
        slug: "auth",
        updatedAt: "1 week ago",
        author: "Tom Nguyen",
        wordCount: 740,
      },
    ],
  },
  {
    id: "doc-4",
    title: "Design System",
    description:
      "Component library, tokens, and usage guidelines for product and engineering teams.",
    slug: "design-system",
    domain: "design.geekapps.io",
    status: "published",
    updatedAt: "1 week ago",
    author: "Lena Müller",
    authorInitial: "L",
    pageCount: 62,
    liveUrl: "https://design.geekapps.io",
    branch: "main",
    repo: "geekapps/design-system",
    tags: ["design", "components", "tokens"],
    pages: [
      {
        id: "p14",
        title: "Getting Started",
        slug: "getting-started",
        updatedAt: "1 week ago",
        author: "Lena Müller",
        wordCount: 530,
      },
      {
        id: "p15",
        title: "Color Tokens",
        slug: "color-tokens",
        updatedAt: "2 weeks ago",
        author: "Lena Müller",
        wordCount: 890,
      },
      {
        id: "p16",
        title: "Typography",
        slug: "typography",
        updatedAt: "3 weeks ago",
        author: "Ana Lima",
        wordCount: 670,
      },
      {
        id: "p17",
        title: "Button",
        slug: "button",
        updatedAt: "3 weeks ago",
        author: "Lena Müller",
        wordCount: 1430,
      },
      {
        id: "p18",
        title: "Form",
        slug: "form",
        updatedAt: "1 month ago",
        author: "Ana Lima",
        wordCount: 2100,
      },
    ],
  },
  {
    id: "doc-5",
    title: "Status Page Docs",
    description:
      "Documentation for the public status page configuration, incident templates, and subscriber management.",
    slug: "status-page",
    domain: "sdk.geekapps.io",
    subdomain: "status",
    status: "archived",
    updatedAt: "1 month ago",
    author: "Tom Nguyen",
    authorInitial: "T",
    pageCount: 7,
    liveUrl: "https://status.sdk.geekapps.io",
    branch: "main",
    repo: "geekapps/status-page",
    tags: ["status", "incidents"],
    pages: [
      {
        id: "p19",
        title: "Overview",
        slug: "overview",
        updatedAt: "1 month ago",
        author: "Tom Nguyen",
        wordCount: 340,
      },
      {
        id: "p20",
        title: "Incident Templates",
        slug: "incident-templates",
        updatedAt: "1 month ago",
        author: "Tom Nguyen",
        wordCount: 510,
      },
    ],
  },
];

// Group documents by domain
export function getDocsByDomain(): DomainGroup[] {
  const map = new Map<string, DomainGroup>();

  for (const doc of DOCUMENTS) {
    if (!map.has(doc.domain)) {
      map.set(doc.domain, { domain: doc.domain, subdomains: [], docs: [] });
    }
    const group = map.get(doc.domain)!;

    if (doc.subdomain) {
      const existing = group.subdomains.find(
        (s) => s.subdomain === doc.subdomain,
      );
      if (existing) {
        existing.docs.push(doc);
      } else {
        group.subdomains.push({ subdomain: doc.subdomain, docs: [doc] });
      }
    } else {
      group.docs.push(doc);
    }
  }

  return Array.from(map.values());
}
