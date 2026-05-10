"use client";

import {
  Boxes,
  ChevronsUpDown,
  Cog,
  Database,
  FileStack,
  FolderKanban,
  Globe2,
  LayoutDashboard,
  ListChecks,
  MoreVertical,
  Network,
  PlayCircle,
  Search,
  Workflow,
} from "lucide-react";
import Image from "next/image";
import * as React from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { EditorDesignSwitcher } from "./editor-design-switcher";

type Item = { icon: React.ComponentType<{ className?: string }>; label: string };

const customer: Item[] = [
  { icon: Database, label: "Datasets" },
  { icon: FileStack, label: "Artifacts" },
];

const project: Item[] = [
  { icon: FolderKanban, label: "Project" },
  { icon: Workflow, label: "Automations" },
  { icon: Globe2, label: "Worlds" },
  { icon: ListChecks, label: "Tasks" },
  { icon: PlayCircle, label: "Batch Runs" },
  { icon: Network, label: "Pipelines" },
];

const annotator: Item[] = [
  { icon: ListChecks, label: "Tasks" },
  { icon: LayoutDashboard, label: "Dashboards" },
];

const account: Item[] = [{ icon: Cog, label: "Account" }];

function Group({
  label,
  items,
  active,
}: {
  label: string;
  items: Item[];
  active?: string;
}) {
  return (
    <SidebarGroup className="pt-2">
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-px">
          {items.map((item) => (
            <SidebarMenuItem key={`${label}-${item.label}`}>
              <SidebarMenuButton
                size="sm"
                isActive={item.label === active}
                render={<a href="#" />}
              >
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function EditorSidebar(props: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar {...props}>
      <SidebarHeader className="gap-0 p-0">
        <div className="flex h-11 shrink-0 items-center gap-2 border-b px-3">
          <Image
            src="/mercor-logo.png"
            alt="Mercor"
            width={20}
            height={20}
            className="size-5"
            priority
          />
          <span className="text-base">Studio</span>
        </div>
        <div className="p-2 pb-0">
          <EditorDesignSwitcher />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <div className="px-2 pt-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search…"
              className="h-7 w-full rounded-md border border-border bg-background pl-7 pr-2 text-xs font-medium shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            />
          </div>
        </div>
        <Group label="Customer" items={customer} />
        <Group label="Project" items={project} active="Worlds" />
        <Group label="Annotator" items={annotator} />
        <Group label="Account" items={account} />
      </SidebarContent>

      <SidebarFooter className="gap-3 px-2 pb-3">
        <button
          type="button"
          className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md border bg-background px-2 text-left shadow-xs transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <span className="flex size-5 items-center justify-center rounded bg-primary/15 text-primary">
            <Boxes className="size-3.5" />
          </span>
          <span className="truncate text-xs font-medium">
            Alabaster · Cornerstone
          </span>
          <ChevronsUpDown className="ml-auto size-3 text-muted-foreground" />
        </button>

        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar className="shadow-sm">
              <AvatarFallback className="bg-background text-xs font-medium">
                M
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-sm font-medium">Manan</span>
              <span className="truncate text-xs text-muted-foreground">
                manan@mercor.com
              </span>
            </div>
          </div>
          <Button variant="ghost" size="icon-sm">
            <MoreVertical />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
