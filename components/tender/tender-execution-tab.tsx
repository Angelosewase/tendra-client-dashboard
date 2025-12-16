"use client";

import { useState } from "react";
import { TenderTabProps } from "./types";
import { Id } from "@/convex/_generated/dataModel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Target,
  Package,
  AlertTriangle,
  Clock,
  ArrowLeft,
  Calendar,
  FileText,
  CheckCircle2,
  ClipboardList,
  ShoppingCart,
  Truck,
  Shield,
  MessageSquare,
  Activity,
  CheckSquare,
  ArrowRight,
} from "lucide-react";
import { AwardSnapshot } from "../tender-execution/award-snapshot";
import { ExecutionRoadmap } from "../tender-execution/execution-roadmap";
import { MilestonesManager } from "../tender-execution/milestones-manager";
import { TaskBoard } from "../tender-execution/task-board";
import { ResourceProcurement } from "../tender-execution/resource-procurement";
import { DeliverablesTracker } from "../tender-execution/deliverables-tracker";
import { IssuesRisks } from "../tender-execution/issues-risks";
import { ClientCommunication } from "../tender-execution/client-communication";
import { ActivityLog } from "../tender-execution/activity-log";
import { CloseoutManager } from "../tender-execution/closeout-manager";

type SectionId =
  | "overview"
  | "tasks"
  | "resources"
  | "risks"
  | "activity"
  | null;
type ActionId = string | null;

interface Section {
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  actions: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
    component: React.ComponentType<any>;
    props?: Record<string, any>;
  }[];
}

const sections: Section[] = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    title: "Execution Overview",
    subtitle: "Award snapshot and execution roadmap",
    actions: [
      // {
      //   id: "award-snapshot",
      //   label: "Award Snapshot",
      //   icon: FileText,
      //   description: "View contract details and deadlines",
      //   component: AwardSnapshot,
      // },
      {
        id: "execution-roadmap",
        label: "Execution Roadmap",
        icon: Calendar,
        description: "View macro timeline and phases",
        component: ExecutionRoadmap,
        props: { tenderId: undefined }, // Will be set dynamically
      },
    ],
  },
  {
    id: "tasks",
    label: "Milestones & Tasks",
    icon: Target,
    title: "Milestones & Tasks",
    subtitle: "Track contract milestones and operational tasks",
    actions: [
      {
        id: "milestones",
        label: "Milestones Manager",
        icon: CheckCircle2,
        description: "Track contract milestones",
        component: MilestonesManager,
        props: { tenderId: undefined }, // Will be set dynamically
      },
      {
        id: "task-board",
        label: "Task Board",
        icon: ClipboardList,
        description: "Manage operational tasks",
        component: TaskBoard,
        props: { tenderId: undefined }, // Will be set dynamically
      },
    ],
  },
  {
    id: "resources",
    label: "Resources & Deliverables",
    icon: Package,
    title: "Resources & Deliverables",
    subtitle: "Manage procurement and track deliverables",
    actions: [
      {
        id: "procurement",
        label: "Resource & Procurement",
        icon: ShoppingCart,
        description: "Track resources and procurement",
        component: ResourceProcurement,
      },
      {
        id: "deliverables",
        label: "Deliverables Tracker",
        icon: Truck,
        description: "Track client deliverables",
        component: DeliverablesTracker,
      },
    ],
  },
  {
    id: "risks",
    label: "Risks & Communication",
    icon: AlertTriangle,
    title: "Risks & Communication",
    subtitle: "Monitor issues, risks, and client communication",
    actions: [
      {
        id: "issues-risks",
        label: "Issues & Risks Register",
        icon: Shield,
        description: "Monitor issues and risks",
        component: IssuesRisks,
      },
      {
        id: "client-communication",
        label: "Client Communication",
        icon: MessageSquare,
        description: "Manage client contacts",
        component: ClientCommunication,
      },
    ],
  },
  // {
  //   id: "activity",
  //   label: "Activity & Close-out",
  //   icon: Clock,
  //   title: "Activity & Close-out",
  //   subtitle: "View activity log and manage close-out process",
  //   actions: [
  //     {
  //       id: "activity-log",
  //       label: "Activity Log",
  //       icon: Activity,
  //       description: "View execution activity timeline",
  //       component: ActivityLog,
  //     },
  //     {
  //       id: "closeout",
  //       label: "Close-out Manager",
  //       icon: CheckSquare,
  //       description: "Manage contract close-out",
  //       component: CloseoutManager,
  //     },
  //   ],
  // },
];

interface TenderExecutionTabProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

export default function TenderExecutionTab({ tender, tenderId }: TenderExecutionTabProps) {
  const [selectedSection, setSelectedSection] = useState<SectionId>(null);

  const currentSection = sections.find((s) => s.id === selectedSection);

  const handleBack = () => {
    setSelectedSection(null);
  };

  // Render main actions view
  if (!selectedSection) {
    return (
      <div className="max-w-4xl mx-auto  mt-10 space-y-12 ">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">
            Execution Management
          </h2>
          <p className="text-muted-foreground">
            Orchestrate your tender's success—choose a section below to
            efficiently manage every phase of contract execution.
          </p>
        </div>
        <div className="space-y-4">
          {sections.map((section, index) => {
            const Icon = section.icon;
            const borderColors = [
              "border-purple-500",
              "border-teal-500",
              "border-pink-500",
              "border-blue-500",
              "border-orange-500",
            ];
            const borderColor = borderColors[index % borderColors.length];

            return (
              <Card
                key={section.id}
                className=" p-0 max-w-lg  hover:bg-muted/50 transition-all duration-300 hover:scale-105 cursor-pointer "
                onClick={() => setSelectedSection(section.id)}
              >
                <CardHeader className="px-0 mb-0 flex items-center justify-between  ">
                  <div className="flex items-stretch gap-4 h-20 ">
                    <div
                      className={`w-20 h-full min-h-[4rem] rounded-l-xl border-2 ${borderColor} flex items-center justify-center bg-muted/50 shrink-0`}
                    >
                      <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                        <Icon className="h-5 w-5 text-foreground" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <CardTitle className="text-base font-semibold ">
                        {section.label}
                      </CardTitle>
                      <CardDescription className="text-sm text-muted-foreground leading-relaxed">
                        {section.subtitle}
                      </CardDescription>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground ml-2 mr-4" />
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Render section content - all actions on the same page
  if (currentSection) {
    return (
      <div className="w-full">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight -">
              {currentSection.title}
            </h2>
            {/* <p className="text-muted-foreground">{currentSection.subtitle}</p> */}
          </div>
        </div>
        <div className="space-y-8">
          {currentSection.actions.map((action) => {
            const ActionComponent = action.component;
            const actionProps = action.props || {};

            // Special handling for AwardSnapshot which needs tender props
            if (action.id === "award-snapshot") {
              actionProps.tender = tender;
              actionProps.contractPeriod = {
                start: tender.awardDate || new Date().toISOString(),
                end: tender.submissionDeadline || new Date().toISOString(),
              };
              actionProps.deliveryDeadline = tender.submissionDeadline;
              actionProps.contractReference = tender.referenceCode;
            }

            // Pass tenderId to ExecutionRoadmap, MilestonesManager, TaskBoard, ResourceProcurement, DeliverablesTracker, IssuesRisks, and ClientCommunication
            if (action.id === "execution-roadmap" || action.id === "milestones" || action.id === "task-board" || action.id === "procurement" || action.id === "deliverables" || action.id === "issues-risks" || action.id === "client-communication") {
              actionProps.tenderId = tenderId;
            }

            return (
              <div key={action.id} className="space-y-4 mt-8">
                <div className="space-y-1">
                  <h3 className="text-xl font-semibold tracking-tight">
                    {action.label}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {action.description}
                  </p>
                </div>
                <ActionComponent {...actionProps} />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
