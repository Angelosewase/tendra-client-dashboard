"use client";

import React, { useState, createContext, useContext } from "react";
import { LayoutDashboard, Target, Activity, Building2 } from "lucide-react";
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

export function AnalyticsTabs({
  children,
  defaultTab = "overview",
}: AnalyticsTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const tabs: Tab[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "tender", label: "Tender", icon: Target },
    { id: "operations", label: "Ops", icon: Activity },
    { id: "market", label: "Market", icon: Building2 },
  ];

  return (
    <AnalyticsTabsContext.Provider value={{ activeTab }}>
      <div className="w-full">
        {/* Tab Navigation */}
        <div className="mx-auto mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-bold">Insights at a Glance</h1>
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
                    "flex items-center gap-2 text-base font-medium transition-all py-1.5 px-3 duration-200 border border-border -ml-px",
                    !isFirst && "border-l-0",
                    isFirst && "rounded-l-xl",
                    isLast && "rounded-r-xl",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="mt-6">{children}</div>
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
