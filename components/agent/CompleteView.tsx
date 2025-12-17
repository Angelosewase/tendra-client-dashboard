import React from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { AIAction, AnalysisType } from "./types";

interface CompleteViewProps {
  action: AIAction;
  analysisType?: AnalysisType;
  onNewAnalysis: () => void;
}

export function CompleteView({ action, analysisType, onNewAnalysis }: CompleteViewProps) {
  return (
    <div className="max-w-lg mx-auto py-12 text-center">
      <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mx-auto mb-5">
        <CheckCircle2 className="h-8 w-8 text-green-500" />
      </div>
      <h3 className="text-lg font-semibold mb-2">Analysis Complete</h3>
      <p className="text-sm text-muted-foreground mb-6">
        {action.id === "find-insights"
          ? "Insights have been generated for your document."
          : `${analysisType?.label} analysis is ready.`}
      </p>
      <p className="text-xs text-muted-foreground mb-8 p-4 bg-muted/30 rounded-lg">
        Results view coming soon...
      </p>
      <Button onClick={onNewAnalysis} variant="outline">
        Analyze Another Document
      </Button>
    </div>
  );
}

