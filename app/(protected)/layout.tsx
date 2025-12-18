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
  Search,
  PieChart,
  Settings2,
  Building2,
  BarChart,
  Folder,
  LifeBuoy,
  MessageSquare,
  Brain
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Navigation items matching sidebar structure
const navigationItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: PieChart,
    category: "Main",
  },
  {
    title: "Projects",
    url: "/projects",
    icon: Folder,
    category: "Main",
  },
  {
    title: "Analytics",
    url: "/analytics",
    icon: BarChart,
    category: "Main",
  },
  {
    title: "Business Profile",
    url: "/business-profile",
    icon: Building2,
    category: "Main",
  },
  {
    title: "Tendra agent",
    url: "/agent",
    icon: Brain,
    category: "Main",
  },
  {
    title: "Support",
    url: "#",
    icon: LifeBuoy,
    category: "Secondary",
  },
  {
    title: "Feedback",
    url: "#",
    icon: MessageSquare,
    category: "Secondary",
  },
  {
    title: "Supply of it equipment",
    url: "#",
    icon: Folder,
    category: "Projects",
  },
  {
    title: "Road construction -souther province",
    url: "#",
    icon: Folder,
    category: "Projects",
  },
  {
    title: "Medical supplies and equipment",
    url: "#",
    icon: Folder,
    category: "Projects",
  },
];

// Navigation Search Component
function NavigationSearch() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredItems = navigationItems.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleItemClick = (url: string) => {
    if (url && url !== "#") {
      router.push(url);
      setIsOpen(false);
      setSearchQuery("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      setSearchQuery("");
    } else if (e.key === "Enter" && filteredItems.length > 0) {
      handleItemClick(filteredItems[0].url);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div className="relative w-[500px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
            type="text"
            placeholder="Search navigation..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            className="pl-9 h-9 text-sm"
          />
        </div>
      </PopoverTrigger>
      <PopoverContent
        className="w-[500px] p-0"
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {filteredItems.length > 0 ? (
          <div className="max-h-[300px] overflow-y-auto">
            {["Main", "Secondary", "Projects"].map((category) => {
              const categoryItems = filteredItems.filter(
                (item) => item.category === category
              );
              if (categoryItems.length === 0) return null;

              return (
                <div key={category}>
                  <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b">
                    {category}
                  </div>
                  {categoryItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.title}
                        onClick={() => handleItemClick(item.url)}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer",
                          item.url === "#" && "opacity-50 cursor-not-allowed"
                        )}
                        disabled={item.url === "#"}
                      >
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="flex-1 text-left">{item.title}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ) : searchQuery ? (
          <div className="p-4 text-sm text-muted-foreground text-center">
            No results found
          </div>
        ) : (
          <div className="p-4 text-sm text-muted-foreground text-center">
            Start typing to search...
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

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
            <div className="flex items-center gap-2">
              <SidebarTrigger className="-ml-1" />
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

            <div className="flex-1 flex justify-center">
              <NavigationSearch />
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
