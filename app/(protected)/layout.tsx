"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { ProtectedRoute } from "@/components/protected-route";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Share,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

// Function to generate breadcrumb items from pathname
function generateBreadcrumbs(pathname: string) {
  const pathSegments = pathname.split("/").filter(Boolean);
  const breadcrumbs: { label: string; href: string }[] = [];

  // Map route segments to readable labels
  const routeLabels: Record<string, string> = {
    dashboard: "Dashboard",
    "business-profile": "Business Profile",
    analytics: "Analytics",
    settings: "Settings",
    projects: "Projects",
  };

  // Always start with Dashboard
  if (pathname === "/dashboard" || pathname === "/") {
    breadcrumbs.push({ label: "Dashboard", href: "/dashboard" });
  } else {
    // Add Dashboard as first breadcrumb
    breadcrumbs.push({ label: "Dashboard", href: "/dashboard" });
    
    // Build breadcrumbs from path segments
    let currentPath = "";
    pathSegments.forEach((segment) => {
      currentPath += `/${segment}`;
      const label = routeLabels[segment] || segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ");
      
      // Only add if it's not dashboard (already added)
      if (segment !== "dashboard") {
        breadcrumbs.push({
          label: label,
          href: currentPath,
        });
      }
    });
  }

  return breadcrumbs;
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [historyLength, setHistoryLength] = useState(1);

  // Track navigation state
  useEffect(() => {
    // Initialize history length
    setHistoryLength(window.history.length);
    
    const handlePopState = () => {
      // When user navigates with browser buttons, update state
      setHistoryLength(window.history.length);
    };

    window.addEventListener("popstate", handlePopState);
    
    // Track when pathname changes to estimate history
    const currentLength = window.history.length;
    setHistoryLength(currentLength);
    
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [pathname]);

  const handleBack = () => {
    router.back();
  };

  const handleForward = () => {
    router.forward();
  };

  // Enable buttons if there's history to navigate
  // Note: This is an approximation - actual history state is browser-managed
  const canGoBack = historyLength > 1;
  const canGoForward = true; // Forward state is harder to track, so we enable it

  const breadcrumbs = generateBreadcrumbs(pathname);

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="border border-gray-100 dark:border-black shadow-none overflow-x-auto ">
          <header className="flex h-12 shrink-0 items-center gap-2 px-4 border-b">
            <SidebarTrigger className="-ml-1" />

            <div className="flex items-center flex-1">
              <Breadcrumb>
                <BreadcrumbList>
                  {breadcrumbs.map((crumb, index) => (
                    <div key={crumb.href} className="flex items-center">
                      {index > 0 && <BreadcrumbSeparator />}
                      <BreadcrumbItem>
                        {index === breadcrumbs.length - 1 ? (
                          <BreadcrumbPage className="font-medium text-foreground">
                            {crumb.label}
                          </BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink 
                            href={crumb.href} 
                            className="text-muted-foreground"
                            asChild
                          >
                            <Link href={crumb.href}>{crumb.label}</Link>
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </div>
                  ))}
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            <div className="flex items-center">
              {/* Navigation arrows */}
              <Button 
                variant="ghost" 
                size="sm" 
                className="p-0"
                onClick={handleBack}
                disabled={!canGoBack}
              >
                <ChevronLeft />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="p-0"
                onClick={handleForward}
                disabled={!canGoForward}
              >
                <ChevronRight />
              </Button>
            </div>
            {/* <div className="flex items-center gap-2 ml-auto">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-muted-foreground"
              >
                <Plus className="h-4 w-4" />
                New Tab
              </Button>


              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Star className="h-4 w-4" />
              </Button>

              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Share className="h-4 w-4" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Duplicate</DropdownMenuItem>
                  <DropdownMenuItem>Move to folder</DropdownMenuItem>
                  <DropdownMenuItem>Export</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive">
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div> */}
          </header>
          <div className="p-4 w-full h-full">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
