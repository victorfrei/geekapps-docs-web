"use client";

import {
  Bell,
  BlocksIcon,
  BookMarked,
  BookOpen,
  Box,
  ChevronRight,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  FileText,
  Folder,
  Gauge,
  Globe,
  HelpCircle,
  Home,
  Info,
  Key,
  Layers,
  LayoutDashboard,
  Link2,
  List,
  Lock,
  Map,
  Package,
  Play,
  Puzzle,
  Rocket,
  Search,
  Settings,
  Shield,
  Star,
  Terminal,
  Users,
  Webhook,
  Wrench,
  Zap,
} from "lucide-react";

import type { LucideIconName } from "./doc-site-types";

type IconComp = React.ComponentType<{ className?: string; size?: number }>;

export const ICON_MAP: Record<LucideIconName, IconComp> = {
  BookOpen,
  FileText,
  Zap,
  Settings,
  Code2,
  Globe,
  Shield,
  Users,
  Star,
  Terminal,
  Database,
  Cpu,
  Cloud,
  Lock,
  Key,
  Package,
  Layers,
  Box,
  Rocket,
  Map,
  Home,
  Info,
  HelpCircle,
  List,
  Search,
  Bell,
  Link2,
  Play,
  ChevronRight,
  Folder,
  LayoutDashboard,
  Puzzle,
  Webhook,
  Gauge,
  Wrench,
  BookMarked,
  FileCode2,
  Blocks: BlocksIcon,
};

export const ALL_ICONS = Object.keys(ICON_MAP) as LucideIconName[];

export function DocIcon({
  name,
  className,
  size,
}: {
  name?: LucideIconName;
  className?: string;
  size?: number;
}) {
  if (!name) return null;
  const Icon = ICON_MAP[name];
  if (!Icon) return null;
  return <Icon className={className} size={size} />;
}
