import React from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { AIAction, AnalysisType } from "./types";
import { Button } from "@/components/ui/button";

interface ProcessingViewProps {
  action: AIAction;
  processingSteps: string[];
  processingStep: number;
  documentName: string;
  analysisType?: AnalysisType;
  error?: string | null;
  onRetry?: () => void;
  onCancel?: () => void;
}

export function ProcessingView({
  action,
  processingSteps,
  processingStep,
  documentName,
  analysisType,
  error,
  onRetry,
  onCancel,
}: ProcessingViewProps) {
  if (error) {
    return (
      <div className="space-y-4 max-w-lg mx-auto py-12">
        <div className="text-center">
          <AlertCircle className="h-10 w-10 mx-auto text-destructive mb-4" />
          <p className="font-medium text-destructive mb-2">
            Analysis Failed
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            {error}
          </p>
          <div className="flex gap-2 justify-center">
            {onRetry && (
              <Button onClick={onRetry} size="sm">
                Try Again
              </Button>
            )}
            {onCancel && (
              <Button onClick={onCancel} variant="outline" size="sm">
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-lg mx-auto py-12">
      <div className="text-center">
        <Loader2 className="h-10 w-10 animate-spin mx-auto text-foreground mb-4" />
        <p className="font-medium">
          Analyzing...
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          {documentName}
        </p>
      </div>
    </div>
  );
}

