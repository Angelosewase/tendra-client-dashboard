"use client";

import React, { useRef, useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Info,
  ClipboardList,
  FileText,
  Send,
  Briefcase,
  Wallet,
  BarChart3,
  MessageSquare,
} from "lucide-react";
import { TenderDetails } from "./types";
import TenderOverviewTab from "./tender-overview-tab";
import TenderPlanningTab from "./tender-planning-tab";
import TenderDocumentsTab from "./tender-documents-tab";
import TenderSubmissionTab from "./tender-submission-tab";
import TenderExecutionTab from "./tender-execution-tab";
import TenderFinancialsTab from "./tender-financials-tab";
import TenderOutcomeTab from "./tender-outcome-tab";
import TenderNotesTab from "./tender-notes-tab";

interface TenderLifecycleTabsProps {
  tender: TenderDetails;
  tenderId?: any;
}

const tabsConfig = [
  {
    id: "overview",
    label: "Overview",
    icon: Info,
    Component: TenderOverviewTab,
  },
  {
    id: "planning",
    label: "Planning",
    icon: ClipboardList,
    Component: TenderPlanningTab,
  },
  {
    id: "documents",
    label: "Documents",
    icon: FileText,
    Component: TenderDocumentsTab,
  },
  // {
  //   id: "submission",
  //   label: "Submission",
  //   icon: Send,
  //   Component: TenderSubmissionTab,
  // },
  {
    id: "execution",
    label: "Execution",
    icon: Briefcase,
    Component: TenderExecutionTab,
  },
  {
    id: "financials",
    label: "Financials",
    icon: Wallet,
    Component: TenderFinancialsTab,
  },
  {
    id: "outcome",
    label: "Outcome & Insights",
    icon: BarChart3,
    Component: TenderOutcomeTab,
  },
  
  // {
  //   id: "notes",
  //   label: "Notes / Comments",
  //   icon: MessageSquare,
  //   Component: TenderNotesTab,
  // },
];

export default function TenderLifecycleTabs({ tender, tenderId }: TenderLifecycleTabsProps) {
  const [showScrollShadow, setShowScrollShadow] = useState(false);
  const tabsContainerRef = useRef<HTMLDivElement>(null);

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
    <Tabs defaultValue={tabsConfig[0].id} className="inline-block w-full">
      <div className="sticky top-20 z-30 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/75 py-1">
        <div
          ref={tabsContainerRef}
          className={`relative flex items-center gap-1 overflow-x-auto pb-2 scrollbar-hide ${
            showScrollShadow
              ? "after:absolute after:right-0 after:top-0 after:bottom-0 after:w-8 after:bg-gradient-to-l after:from-background after:to-transparent"
              : ""
          }`}
          style={{ scrollbarWidth: "none" }}
        >
          <TabsList className="inline-flex flex-nowrap bg-transparent rounded-none p-1 h-auto">
            {tabsConfig.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="flex items-center gap-2 whitespace-nowrap px-5"
              >
                <tab.icon className="h-4 w-4 flex-shrink-0" />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </div>

      {tabsConfig.map(({ id, Component }) => (
        <TabsContent key={id} value={id} className="p-0">
          <Component tender={tender} tenderId={tenderId} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

