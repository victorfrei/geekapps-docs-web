"use client";

import {
  BookOpenIcon,
  BracesIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  Code2Icon,
  HistoryIcon,
  KeyRoundIcon,
  LifeBuoyIcon,
  RocketIcon,
  TerminalSquareIcon,
  WebhookIcon,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";

const guideItems = [
  {
    title: "Introducao",
    url: "#overview",
    icon: <BookOpenIcon />,
    isActive: true,
  },
  {
    title: "Quickstart",
    url: "#quickstart",
    icon: <RocketIcon />,
  },
  {
    title: "Autenticacao",
    url: "#authentication",
    icon: <KeyRoundIcon />,
  },
  {
    title: "Versionamento",
    url: "#versioning",
    icon: <BracesIcon />,
  },
];

const referenceGroups = [
  {
    title: "Recursos",
    items: [
      { title: "Apps", url: "#apps" },
      { title: "Deployments", url: "#deployments" },
      { title: "Webhooks", url: "#webhooks" },
      { title: "Erros", url: "#errors" },
    ],
  },
  {
    title: "Plataforma",
    items: [
      { title: "SDKs", url: "#sdks" },
      { title: "Changelog", url: "#changelog" },
      { title: "Suporte", url: "#support" },
    ],
  },
];

const utilityItems = [
  {
    title: "Webhook Events",
    url: "#webhooks",
    icon: <WebhookIcon />,
  },
  {
    title: "Status Codes",
    url: "#errors",
    icon: <CircleAlertIcon />,
  },
  {
    title: "Client Libraries",
    url: "#sdks",
    icon: <Code2Icon />,
  },
  {
    title: "Roadmap",
    url: "#changelog",
    icon: <HistoryIcon />,
  },
  {
    title: "Ajuda",
    url: "#support",
    icon: <LifeBuoyIcon />,
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar className="border-r-0" {...props}>
      <SidebarHeader className="border-b border-sidebar-border/70 p-4">
        <div className="rounded-2xl border border-sidebar-border/80 bg-sidebar-accent/30 p-4">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
              <TerminalSquareIcon className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">GeekApps API</p>
              <p className="text-xs text-sidebar-foreground/70">
                REST API + Webhooks
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-sidebar-foreground/70">
            <span className="rounded-full bg-sidebar px-2 py-1 font-medium">
              v2.4
            </span>
            <span className="rounded-full border border-sidebar-border px-2 py-1">
              Stable
            </span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Guia</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {guideItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={item.isActive}>
                    <a href={item.url}>
                      {item.icon}
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Referencia</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {referenceGroups.map((group) => (
                <Collapsible key={group.title} defaultOpen>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href={group.items[0]?.url ?? "#overview"}>
                        <BracesIcon />
                        <span>{group.title}</span>
                      </a>
                    </SidebarMenuButton>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuAction className="data-[state=open]:rotate-90">
                        <ChevronRightIcon />
                      </SidebarMenuAction>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {group.items.map((item) => (
                          <SidebarMenuSubItem key={item.title}>
                            <SidebarMenuSubButton href={item.url}>
                              <span>{item.title}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="mt-auto">
          <SidebarGroupLabel>Atalhos</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {utilityItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <a href={item.url}>
                      {item.icon}
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
