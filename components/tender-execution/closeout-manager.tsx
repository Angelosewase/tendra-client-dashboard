"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { FileText, Calendar, User, CheckCircle2, Circle } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

export interface CloseoutItem {
  id: string;
  title: string;
  completed: boolean;
  responsible: string;
  dueDate?: Date;
}

interface CloseoutManagerProps {
  checklist?: CloseoutItem[];
  finalAcceptanceDate?: Date;
  finalReportLink?: string;
}

const defaultChecklist: CloseoutItem[] = [
  {
    id: "co1",
    title: "All deliverables submitted and accepted",
    completed: false,
    responsible: "Project Manager",
    dueDate: new Date(2024, 6, 25),
  },
  {
    id: "co2",
    title: "Final financial reconciliation completed",
    completed: false,
    responsible: "Finance Manager",
    dueDate: new Date(2024, 6, 27),
  },
  {
    id: "co3",
    title: "Client acceptance certificate obtained",
    completed: false,
    responsible: "Project Manager",
    dueDate: new Date(2024, 6, 28),
  },
  {
    id: "co4",
    title: "Final project report submitted",
    completed: false,
    responsible: "Project Manager",
    dueDate: new Date(2024, 6, 30),
  },
  {
    id: "co5",
    title: "All equipment and resources returned",
    completed: false,
    responsible: "Operations Manager",
    dueDate: new Date(2024, 6, 30),
  },
  {
    id: "co6",
    title: "Lessons learned documentation completed",
    completed: false,
    responsible: "Project Manager",
    dueDate: new Date(2024, 6, 30),
  },
];

export function CloseoutManager({
  checklist = defaultChecklist,
  finalAcceptanceDate,
  finalReportLink,
}: CloseoutManagerProps) {
  const [items, setItems] = useState(checklist);

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const readinessPercentage = (completedCount / totalCount) * 100;

  const handleToggle = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Close-out Manager
          </span>
          <Badge variant={readinessPercentage === 100 ? "default" : "secondary"}>
            {readinessPercentage.toFixed(0)}% Ready
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Close-out Readiness</span>
            <span className="font-medium">{completedCount} of {totalCount} completed</span>
          </div>
          <Progress value={readinessPercentage} className="h-2" />
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-sm">Close-out Checklist</h3>
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 p-3 border rounded-md hover:bg-secondary/50 transition-colors"
            >
              <Checkbox
                checked={item.completed}
                onCheckedChange={() => handleToggle(item.id)}
                className="mt-1"
              />
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  {item.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span
                    className={
                      item.completed
                        ? "text-sm line-through text-muted-foreground"
                        : "text-sm font-medium"
                    }
                  >
                    {item.title}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground ml-6">
                  <div className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    <span>{item.responsible}</span>
                  </div>
                  {item.dueDate && (
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>Due: {format(item.dueDate, "MMM d, yyyy")}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {(finalAcceptanceDate || finalReportLink) && (
          <div className="pt-4 border-t space-y-3">
            {finalAcceptanceDate && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Final Acceptance Date:</span>
                <span className="font-medium">{format(finalAcceptanceDate, "PPP")}</span>
              </div>
            )}
            {finalReportLink && (
              <div className="flex items-center gap-2 text-sm">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Final Report:</span>
                <a
                  href={finalReportLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  View Report
                </a>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

