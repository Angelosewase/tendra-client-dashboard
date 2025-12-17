import React from "react";
import { Loader2, CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { AIAction, AnalysisType } from "./types";

interface ProcessingViewProps {
  action: AIAction;
  processingSteps: string[];
  processingStep: number;
  documentName: string;
  analysisType?: AnalysisType;
}

export function ProcessingView({
  action,
  processingSteps,
  processingStep,
  documentName,
  analysisType,
}: ProcessingViewProps) {
  return (
    <div className="space-y-4 max-w-lg mx-auto py-12">
      <div className="text-center mb-8">
        <Loader2 className="h-10 w-10 animate-spin mx-auto text-foreground mb-4" />
        <p className="font-medium">
          {action.id === "find-insights"
            ? "Finding insights..."
            : `Running ${analysisType?.label.toLowerCase()} analysis...`}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          {documentName}
        </p>
      </div>

      {processingSteps.map((step, index) => {
        const isComplete = index < processingStep;
        const isActive = index === processingStep;

        return (
          <div
            key={index}
            className={cn(
              "flex items-center gap-4 p-3 rounded-lg transition-all",
              isActive && "bg-muted/50"
            )}
          >
            <div className="flex-shrink-0">
              {isComplete && <CheckCircle2 className="h-5 w-5 text-green-500" />}
              {isActive && <Loader2 className="h-5 w-5 animate-spin text-foreground" />}
              {!isComplete && !isActive && (
                <Circle className="h-5 w-5 text-muted-foreground/30" />
              )}
            </div>
            <span
              className={cn(
                "text-sm",
                isComplete && "text-muted-foreground",
                isActive && "text-foreground font-medium",
                !isComplete && !isActive && "text-muted-foreground/50"
              )}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}

