"use client";

import React, { useState, createContext, useContext } from "react";
import { 
  LayoutDashboard, 
  Target, 
  DollarSign, 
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
    { id: "financial", label: "Financial", icon: DollarSign },
    { id: "operations", label: "Operations", icon: Activity },
    { id: "market", label: "Market & Risk", icon: Building2 },
  ];

  return (
    <AnalyticsTabsContext.Provider value={{ activeTab }}>
      <div className="w-full">
        {/* Tab Navigation */}
        <div className="mx-auto mb-6 flex items-center justify-center">
          <div className="flex items-center mx-auto gap-2 flex-wrap bg-sidebar p-1 rounded-2xl">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1 rounded-xl text-base font-medium transition-all duration-200",
                    "hover:bg-sidebar",
                    isActive
                      ? "bg-background shadow-sm text-foreground"
                      : "text-muted-foreground hover:text-foreground"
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

