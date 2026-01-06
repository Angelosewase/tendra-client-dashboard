"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Deadline {
  id: string;
  tenderName: string;
  daysRemaining: number;
  currentPhase: string;
  status: "active" | "completed" | "at-risk";
}

// Mock data - replace with actual data from your API
const mockDeadlines: Deadline[] = [
  {
    id: "1",
    tenderName: "Infrastructure Development Project",
    daysRemaining: 2,
    currentPhase: "Submission",
    status: "active",
  },
  {
    id: "2",
    tenderName: "Healthcare Equipment Supply",
    daysRemaining: 5,
    currentPhase: "Planning",
    status: "active",
  },
  {
    id: "3",
    tenderName: "IT Services Contract",
    daysRemaining: 12,
    currentPhase: "Submission",
    status: "active",
  },
  {
    id: "4",
    tenderName: "Educational Materials Procurement",
    daysRemaining: 18,
    currentPhase: "Planning",
    status: "active",
  },
];

function getUrgencyBadge(daysRemaining: number) {
  if (daysRemaining < 0) {
    return { label: "Overdue", variant: "destructive" as const, className: "bg-red-500 text-white" };
  }
  if (daysRemaining <= 3) {
    return { label: "Critical", variant: "destructive" as const, className: "bg-red-500 text-white" };
  }
  if (daysRemaining <= 7) {
    return { label: "At Risk", variant: "outline" as const, className: "bg-orange-500/10 text-orange-600 border-orange-500" };
  }
  return { label: "On Track", variant: "outline" as const, className: "bg-green-500/10 text-green-600 border-green-500" };
}

function getStatusIndicator(status: Deadline["status"]) {
  switch (status) {
    case "active":
      return <div className="h-2 w-2 rounded-full bg-blue-500" />;
    case "at-risk":
      return <div className="h-2 w-2 rounded-full bg-orange-500" />;
    case "completed":
      return <div className="h-2 w-2 rounded-full bg-green-500" />;
    default:
      return <div className="h-2 w-2 rounded-full bg-gray-400" />;
  }
}

export function ImmediateDeadlines() {
  return (
    <Card className="p-0 border-none shadow-none bg-transparent">
      <CardHeader className="p-0 -mb-4">
        <CardTitle className="text-xl font-semibold">Immediate Deadlines</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 p-0">
        {mockDeadlines.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No upcoming deadlines
          </p>
        ) : (
          mockDeadlines.map((deadline, index) => {
            const urgency = getUrgencyBadge(deadline.daysRemaining);
            return (
              <div
                key={deadline.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-all duration-300 ease-out hover:scale-[1.01] active:scale-[0.99] cursor-pointer group animate-fade-in-up"
                style={{
                  animationDelay: `${index * 50}ms`,
                }}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="flex-shrink-0 transition-transform duration-200 group-hover:scale-125">
                    {getStatusIndicator(deadline.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate group-hover:text-primary transition-colors duration-200">
                      {deadline.tenderName}
                    </h4>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-muted-foreground">
                        {deadline.currentPhase}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-hover:rotate-12" />
                    <span className="text-sm font-medium transition-colors duration-200 group-hover:text-primary">
                      {deadline.daysRemaining > 0
                        ? `${deadline.daysRemaining} days`
                        : "Overdue"}
                    </span>
                  </div>
                  <Badge
                    variant={urgency.variant}
                    className={cn("text-xs transition-transform duration-200 group-hover:scale-110", urgency.className)}
                  >
                    {urgency.label}
                  </Badge>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

