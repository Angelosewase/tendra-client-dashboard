"use client";

import React, { useState, createContext, useContext } from "react";
import { 
  LayoutDashboard, 
  Target, 
  Activity, 
  Building2 
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Tab {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface AnalyticsTabsContextType {
  activeTab: string;
}

const AnalyticsTabsContext = createContext<AnalyticsTabsContextType>({
  activeTab: "overview",
});

interface AnalyticsTabsProps {
  children: React.ReactNode;
  defaultTab?: string;
}

export function AnalyticsTabs({ children, defaultTab = "overview" }: AnalyticsTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const tabs: Tab[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "tender", label: "Tender Performance", icon: Target },
    { id: "operations", label: "Operations", icon: Activity },
    { id: "market", label: "Market & Risk", icon: Building2 },
  ];

  return (
    <AnalyticsTabsContext.Provider value={{ activeTab }}>
      <div className="w-full">
        {/* Tab Navigation */}
        <div className="mx-auto mb-6 flex items-center justify-center">
          <div className="flex">
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              // Only first and last get rounded corners
              const isFirst = idx === 0;
              const isLast = idx === tabs.length - 1;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 text-base font-medium transition-all py-2 px-4 duration-200 border border-border -ml-px",
                    !isFirst && "border-l-0",
                    isFirst && "rounded-l-xl",
                    isLast && "rounded-r-xl",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-muted-foreground hover:text-foreground"
                  )}
                  style={{
                    // Remove default border radius unless first/last
                    borderRadius: isFirst ? '0.75rem 0 0 0.75rem' : isLast ? '0 0.75rem 0.75rem 0' : 0
                  }}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {children}
        </div>
      </div>
    </AnalyticsTabsContext.Provider>
  );
}

interface TabPanelProps {
  tabId: string;
  children: React.ReactNode;
}

export function TabPanel({ tabId, children }: TabPanelProps) {
  const { activeTab } = useContext(AnalyticsTabsContext);
  
  if (activeTab !== tabId) {
    return null;
  }
  
  return <>{children}</>;
}

