"use client";

import * as React from "react";
import { PieChart, Settings2, BookOpen, Frame, Folder } from "lucide-react";

import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAuthContext } from "@/contexts/auth-context";

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: PieChart,
    },
    {
      title: "Projects",
      url: "/projects",
      icon: Folder,
    },
    {
      title: "Analytics",
      url: "/analytics",
      icon: Frame,
    },
    {
      title: "Business Profile",
      url: "/business-profile",
      icon: BookOpen,
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings2,
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "#",
      icon: Settings2,
    },
    {
      title: "Feedback",
      url: "#",
      icon: BookOpen,
    },
  ],
  projects: [
    {
      name: "Supply of it equipment",
      url: "#",
    },
    {
      name: "Road construction -souther province ",
      url: "#",
    },
    {
      name: "Medical supplies and equipment",
      url: "#",
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuthContext();

  // Transform user data to match NavUser component's expected format
  const userData = user
    ? {
        name: `${user.firstName} ${user.lastName}`.trim(),
        email: user.email,
        avatar: "", // Will use initials fallback
      }
    : null;

  return (
    <Sidebar variant="inset" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {userData && <NavUser user={userData} />}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
    </Sidebar>
  );
}
