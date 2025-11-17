"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  GanttProvider,
  GanttHeader,
  GanttSidebar,
  GanttSidebarGroup,
  GanttSidebarItem,
  GanttTimeline,
  GanttFeatureList,
  GanttFeatureListGroup,
  GanttFeatureRow,
  GanttToday,
  type GanttFeature,
  type GanttStatus,
} from "@/components/kibo-ui/gantt";
import { Calendar } from "lucide-react";
import { useMemo } from "react";

interface ExecutionPhase extends GanttFeature {
  description?: string;
}

interface ExecutionRoadmapProps {
  phases?: ExecutionPhase[];
}

const defaultPhases: ExecutionPhase[] = [
  {
    id: "phase-1",
    name: "Mobilization",
    startAt: new Date(2024, 0, 1),
    endAt: new Date(2024, 0, 30),
    status: { id: "completed", name: "Completed", color: "#22c55e" },
    description: "Initial setup and resource allocation",
  },
  {
    id: "phase-2",
    name: "Procurement",
    startAt: new Date(2024, 0, 25),
    endAt: new Date(2024, 2, 15),
    status: { id: "in-progress", name: "In Progress", color: "#3b82f6" },
    description: "Sourcing and acquiring resources",
  },
  {
    id: "phase-3",
    name: "Delivery",
    startAt: new Date(2024, 2, 10),
    endAt: new Date(2024, 5, 30),
    status: { id: "pending", name: "Pending", color: "#e5e7eb" },
    description: "Main delivery and implementation",
  },
  {
    id: "phase-4",
    name: "Reporting",
    startAt: new Date(2024, 5, 25),
    endAt: new Date(2024, 6, 15),
    status: { id: "pending", name: "Pending", color: "#e5e7eb" },
    description: "Progress reporting and documentation",
  },
  {
    id: "phase-5",
    name: "Close-out",
    startAt: new Date(2024, 6, 10),
    endAt: new Date(2024, 6, 30),
    status: { id: "pending", name: "Pending", color: "#e5e7eb" },
    description: "Final acceptance and closure",
  },
];

export function ExecutionRoadmap({ phases = defaultPhases }: ExecutionRoadmapProps) {
  const groupedPhases = useMemo(() => {
    const groups: Record<string, GanttFeature[]> = {};
    phases.forEach((phase) => {
      const group = phase.status.name;
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(phase);
    });
    return groups;
  }, [phases]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Execution Roadmap
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[500px] w-full">
          <GanttProvider range="monthly" zoom={100}>
            <GanttSidebar>
              {Object.entries(groupedPhases).map(([groupName, groupPhases]) => (
                <GanttSidebarGroup key={groupName} name={groupName}>
                  {groupPhases.map((phase) => (
                    <GanttSidebarItem key={phase.id} feature={phase} />
                  ))}
                </GanttSidebarGroup>
              ))}
            </GanttSidebar>
            <GanttTimeline>
              <GanttHeader />
              <GanttFeatureList>
                {Object.entries(groupedPhases).map(([groupName, groupPhases]) => (
                  <GanttFeatureListGroup key={groupName}>
                    <GanttFeatureRow features={groupPhases} />
                  </GanttFeatureListGroup>
                ))}
              </GanttFeatureList>
              <GanttToday />
            </GanttTimeline>
          </GanttProvider>
        </div>
      </CardContent>
    </Card>
  );
}

