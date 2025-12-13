"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Building2,
  FileText,
  Wallet,
  Users,
} from "lucide-react";
import CompanyInformationTab from "@/components/business-profile/company-info";
import LegalInfo from "@/components/business-profile/legal-info";
import FinancialInfo from "@/components/business-profile/financial-info";
import StaffInfo from "@/components/business-profile/staff-info";

const tabs = [
  {
    id: "company-informa",
    label: "Company",
    description: "Company information & details",
    icon: Building2,
    component: CompanyInformationTab,
  },
  {
    id: "legal-and-compliance-documents",
    label: "Legal",
    description: "Legal documents & compliance",
    icon: FileText,
    component: LegalInfo,
  },
  {
    id: "financial-capacity",
    label: "Financial",
    description: "Financial capacity & records",
    icon: Wallet,
    component: FinancialInfo,
  },
  {
    id: "key-staff",
    label: "Team",
    description: "Key staff & personnel",
    icon: Users,
    component: StaffInfo,
  },
];

export default function BusinessProfileContainer() {
  const [activeTab, setActiveTab] = useState(tabs[0].id);

  const renderActiveContent = () => {
    const activeTabData = tabs.find((tab) => tab.id === activeTab);
    if (!activeTabData) return null;

    return activeTabData.component ? (
      React.createElement(activeTabData.component)
    ) : (
      <div>Tab data not found...</div>
    );
  };

  return (
    <div className=" flex flex-col">
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        {/* Content Section - Left Side */}
        <section className="flex-1 overflow-auto p-2 md:p-4 border-r">
          {renderActiveContent()}
        </section>

        {/* Tabs Section - Right Side */}
        <aside className="lg:w-72 flex-shrink-0 bg-card border-t lg:border-t-0 lg:border-l p-4 lg:p-0 lg:bg-transparent lg:border-none overflow-y-auto">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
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
                      isActive
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground"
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
      </div>
    </div>
  );
}
