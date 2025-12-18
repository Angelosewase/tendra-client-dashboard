"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Clock } from "lucide-react";

interface PipelineStage {
  id: string;
  name: string;
  count: number;
  topUrgentTender?: {
    id: string;
    name: string;
    daysRemaining: number;
  };
}

// Mock data - replace with actual data from your API
const mockPipelineStages: PipelineStage[] = [
  {
    id: "draft",
    name: "Draft",
    count: 3,
    topUrgentTender: {
      id: "1",
      name: "Water Supply Project",
      daysRemaining: 15,
    },
  },
  {
    id: "planning",
    name: "Planning",
    count: 8,
    topUrgentTender: {
      id: "2",
      name: "Healthcare Equipment Supply",
      daysRemaining: 5,
    },
  },
  {
    id: "submission",
    name: "Submission",
    count: 5,
    topUrgentTender: {
      id: "3",
      name: "Infrastructure Development Project",
      daysRemaining: 2,
    },
  },
  {
    id: "award-decision",
    name: "Award Decision",
    count: 4,
    topUrgentTender: {
      id: "4",
      name: "IT Services Contract",
      daysRemaining: 30,
    },
  },
  {
    id: "execution",
    name: "Execution",
    count: 6,
    topUrgentTender: {
      id: "5",
      name: "Road Construction Phase 2",
      daysRemaining: 45,
    },
  },
  {
    id: "closed",
    name: "Closed",
    count: 12,
  },
];

export function TenderPipelineOverview() {
  return (
    <Card className="p-0 border-none shadow-none col-span-2  pr-4 bg-transparent">
      <CardHeader className="p-0 -mb-4">
        <CardTitle className="text-xl font-semibold">Tender Pipeline Overview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 p-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockPipelineStages.map((stage, index) => (
            <div
              key={stage.id}
              className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.98] cursor-pointer group animate-fade-in-up"
              style={{
                animationDelay: `${index * 50}ms`,
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-sm group-hover:text-primary transition-colors duration-200">
                  {stage.name}
                </h4>
                <Badge variant="secondary" className="text-xs transition-transform duration-200 group-hover:scale-110">
                  {stage.count}
                </Badge>
              </div>
              {stage.topUrgentTender && (
                <div className="mt-3 pt-3 border-t">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate group-hover:text-primary transition-colors duration-200">
                        {stage.topUrgentTender.name}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Clock className="h-3 w-3 text-muted-foreground transition-transform duration-200 group-hover:rotate-12" />
                        <span className="text-xs text-muted-foreground">
                          {stage.topUrgentTender.daysRemaining} days
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

