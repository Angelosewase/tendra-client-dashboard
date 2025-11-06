import React from "react";
import { cn } from "@/lib/utils";

export interface VerticalTabItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

interface VerticalTabsProps {
  tabs: VerticalTabItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  children: React.ReactNode;
  className?: string;
  sidebarClassName?: string;
  contentClassName?: string;
}

export function VerticalTabsLayout({
  tabs,
  activeTab,
  onTabChange,
  children,
  className,
  sidebarClassName,
  contentClassName,
}: VerticalTabsProps) {
  return (
    <div className={cn("flex flex-col lg:flex-row gap-6", className)}>
      <aside
        className={cn(
          "lg:w-72 flex-shrink-0",
          "bg-card border rounded-lg p-4 lg:p-0 lg:bg-transparent lg:border-none",
          "sticky top-20 self-start",
          sidebarClassName
        )}
      >
        <nav className="space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "w-full text-left p-3 rounded-md transition-colors border",
                  "flex items-start gap-3",
                  isActive
                    ? "bg-sidebar border-transparent"
                    : "border-transparent hover:bg-sidebar"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border",
                    isActive ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"
                  )}
                >
                  {Icon ? <Icon className="h-4 w-4" /> : tab.label[0]}
                </span>
                <span className="flex-1 min-w-0">
                  <span
                    className={cn(
                      "block text-sm font-semibold",
                      isActive ? "text-primary" : "text-foreground"
                    )}
                  >
                    {tab.label}
                  </span>
                  {tab.description ? (
                    <span className="block text-xs text-muted-foreground mt-1">
                      {tab.description}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      <section
        className={cn(
          "flex-1",
          "border-l",
          contentClassName
        )}
      >
        {children}
      </section>
    </div>
  );
}

