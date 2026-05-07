"use client";

import {
  Building2,
  Hammer,
  LayoutDashboard,
  MoreVertical,
} from "lucide-react";
import Image from "next/image";
import * as React from "react";

import { AnnotatorDesignSwitcher } from "@/app/_layouts/sidebar-switcher";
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

const navItems = [
  { icon: Hammer, label: "All Tasks" },
  { icon: LayoutDashboard, label: "Unclaimed Tasks (88)" },
  { icon: LayoutDashboard, label: "My Tasks (4)" },
  { icon: Building2, label: "My Account" },
];

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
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
          <AnnotatorDesignSwitcher />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="pt-2">
          <SidebarGroupLabel>Annotator</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton size="sm" render={<a href="#" />}>
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="pb-3 pl-3">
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
