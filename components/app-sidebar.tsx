"use client";

import * as React from "react";
import { 
  PieChart, 
  Settings2, 
  Building2, 
  BarChart, 
  Folder,
  LifeBuoy,
  MessageSquare,
  Brain
} from "lucide-react";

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
      icon: BarChart,
    },
    {
      title: "Tendra Agent",
      url: "/agent",
      icon: Brain,
    },
    {
      title: "Business Profile",
      url: "/business-profile",
      icon: Building2,
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "#",
      icon: LifeBuoy,
    },
    {
      title: "Feedback",
      url: "#",
      icon: MessageSquare,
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
