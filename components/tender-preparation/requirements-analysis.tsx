import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle } from "lucide-react";

export interface Requirement {
  id: string;
  title: string;
  summary: string;
  type: string;
  priority: string;
  status: "Available" | "Pending";
}

interface RequirementsAnalysisProps {
  requirements: Requirement[];
  onUpdateStatus: (requirementId: string, status: Requirement["status"]) => void;
}

const priorityStyles: Record<string, string> = {
  Critical: "bg-red-100 text-red-800 border-red-200",
  High: "bg-orange-100 text-orange-800 border-orange-200",
  Medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Low: "bg-green-100 text-green-800 border-green-200",
};

const typeStyles: Record<string, string> = {
  Technical: "bg-blue-100 text-blue-800",
  Financial: "bg-purple-100 text-purple-800",
  Legal: "bg-red-100 text-red-800",
  Administrative: "bg-gray-100 text-gray-800",
  Compliance: "bg-green-100 text-green-800",
};

function getPriorityBadge(priority: string) {
  return priorityStyles[priority] ?? priorityStyles.Medium;
}

function getTypeBadge(type: string) {
  return typeStyles[type] ?? typeStyles.Administrative;
}

export function RequirementsAnalysis({
  requirements,
  onUpdateStatus,
}: RequirementsAnalysisProps) {
  return (
    <div className="space-y-6">
      <header className="border-b px-6 py-4">
        <h2 className="text-xl font-semibold">Requirements Analysis</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Review the tender requirements and confirm when each one becomes available.
        </p>
      </header>

      <div className="px-6 pb-6 space-y-3">
        {requirements.map((requirement) => (
          <article
            key={requirement.id}
            className="border border-border rounded-lg p-5 bg-card/60 backdrop-blur"
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 mt-1">
                <StatusIcon status={requirement.status} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-muted-foreground">
                    {requirement.id}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full ${getTypeBadge(requirement.type)}`}>
                    {requirement.type}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full border ${getPriorityBadge(requirement.priority)}`}>
                    {requirement.priority}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-foreground">{requirement.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                  {requirement.summary}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-4">
              <Badge
                variant="outline"
                className={
                  requirement.status === "Available"
                    ? "border-emerald-200 text-emerald-600 bg-emerald-50"
                    : "border-amber-200 text-amber-600 bg-amber-50"
                }
              >
                {requirement.status === "Available" ? "Available" : "Awaiting"}
              </Badge>

              <Button
                size="sm"
                variant={requirement.status === "Available" ? "outline" : "default"}
                className="ml-auto"
                onClick={() =>
                  onUpdateStatus(
                    requirement.id,
                    requirement.status === "Available" ? "Pending" : "Available"
                  )
                }
              >
                {requirement.status === "Available" ? "Mark as Pending" : "Mark as Available"}
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function StatusIcon({ status }: { status: Requirement["status"] }) {
  if (status === "Available") {
    return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
  }

  return <Circle className="w-5 h-5 text-amber-400" />;
}

