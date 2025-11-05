"use client";

import React, { useRef, useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Building2,
  FileText,
  Wallet,
  Users,
  FolderKanban,
  Settings,
  ToolCase,
} from "lucide-react";
import CompanyInformationTab from "@/components/business-profile/company-info";
import LegalInfo from "@/components/business-profile/legal-info";
import FinancialInfo from "@/components/business-profile/financial-info";
import StaffInfo from "@/components/business-profile/staff-info";

const tabs = [
  {
    id: "company-information",
    label: "Company",
    icon: Building2,
    component: CompanyInformationTab,
  },
  {
    id: "legal-and-compliance-documents",
    label: "Legal",
    icon: FileText,
    component: LegalInfo,
  },
  {
    id: "financial-capacity",
    label: "Financial",
    icon: Wallet,
    component: FinancialInfo,
  },
  { id: "key-staff", label: "Team", icon: Users, component: StaffInfo },
  { id: "equipments-and-assets", label: "Equipments", icon: ToolCase },
  { id: "past-projects-and-reference", label: "Projects", icon: FolderKanban },
  { id: "settings-and-meta", label: "Settings", icon: Settings },
];

export default function BusinessProfileContainer() {
  const [showScrollShadow, setShowScrollShadow] = useState(false);
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  // Check if content overflows to show scroll shadow
  useEffect(() => {
    const checkOverflow = () => {
      if (tabsContainerRef.current) {
        const { scrollWidth, clientWidth } = tabsContainerRef.current;
        setShowScrollShadow(scrollWidth > clientWidth);
      }
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, []);

  return (
    <div className="p-2 md:p-4">
      <h1 className="text-xl md:text-2xl font-semibold mb-6">
        Business Profile
      </h1>

      <Tabs
        defaultValue="company-information"
        className="w-full rounded-none p-0 "
      >
        <div className="relative">
          <div
            ref={tabsContainerRef}
            className={`relative flex items-center gap-1 overflow-x-auto pb-2 scrollbar-hide ${
              showScrollShadow
                ? "after:absolute after:right-0 after:top-0 after:bottom-0 after:w-8 after:bg-gradient-to-l after:from-background after:to-transparent"
                : ""
            }`}
            style={{ scrollbarWidth: "none" }}
          >
            <TabsList className="flex-nowrap bg-transparent  rounded-none p-1 h-auto min-w-min w-full">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="flex items-center gap-2 whitespace-nowrap"
                >
                  <tab.icon className="h-4 w-4 flex-shrink-0" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>

        {tabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className=" p-0 ">
            {tab.component ? (
              React.createElement(tab.component)
            ) : (
              <div>Content goes here...</div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
