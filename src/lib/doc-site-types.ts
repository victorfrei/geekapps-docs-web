import type { EditorBlock } from "@/contexts/EditorManager";

export type LucideIconName =
  | "BookOpen"
  | "FileText"
  | "Zap"
  | "Settings"
  | "Code2"
  | "Globe"
  | "Shield"
  | "Users"
  | "Star"
  | "Terminal"
  | "Database"
  | "Cpu"
  | "Cloud"
  | "Lock"
  | "Key"
  | "Package"
  | "Layers"
  | "Box"
  | "Rocket"
  | "Map"
  | "Home"
  | "Info"
  | "HelpCircle"
  | "List"
  | "Search"
  | "Bell"
  | "Link2"
  | "Play"
  | "ChevronRight"
  | "Folder"
  | "LayoutDashboard"
  | "Puzzle"
  | "Webhook"
  | "Gauge"
  | "Wrench"
  | "BookMarked"
  | "FileCode2"
  | "Blocks";

export interface DocNavPage {
  id: string;
  slug: string;
  title: string;
  icon?: LucideIconName;
  /** Nested sub-pages, rendered collapsibly under this page in the navbar. */
  children?: DocNavPage[];
}

export interface DocNavSection {
  id: string;
  title: string;
  icon?: LucideIconName;
  pages: DocNavPage[];
}

export interface DocHeaderTab {
  id: string;
  label: string;
  href: string;
}

export type ActionButtonColor =
  | "emerald"
  | "blue"
  | "violet"
  | "rose"
  | "amber"
  | "white";

export interface DocActionButton {
  id: string;
  label: string;
  href: string;
  icon?: LucideIconName;
  color?: ActionButtonColor;
}

export interface DocFooterLink {
  id: string;
  label: string;
  href: string;
}

export interface DocFooterColumn {
  id: string;
  title: string;
  links: DocFooterLink[];
}

export type SocialPlatform =
  | "twitter"
  | "github"
  | "linkedin"
  | "discord"
  | "youtube";

export interface DocSocialLink {
  id: string;
  platform: SocialPlatform;
  href: string;
}

export interface DocFooterConfig {
  logoText: string;
  columns: DocFooterColumn[];
  socials: DocSocialLink[];
  legalLinks: DocFooterLink[];
  copyright: string;
}

export interface DocPage {
  id: string;
  slug: string;
  title: string;
  blocks: EditorBlock[];
}

export interface DocSiteConfig {
  logoSrc: string | null;
  logoText: string;
  baseSlug: string;
  header: {
    tabs: DocHeaderTab[];
    /** User-configurable CTA/action buttons on the right side of the header */
    actionButtons: DocActionButton[];
  };
  navbar: DocNavSection[];
  pages: Record<string, DocPage>;
  footer: DocFooterConfig;
}

export interface DocSiteState {
  draft: DocSiteConfig;
  published: DocSiteConfig | null;
  lastSaved: string | null;
}
