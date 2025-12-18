import React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { FocusArea } from "./types";

interface FindInsightsConfigProps {
  focusAreas: FocusArea[];
  selectedFocusAreas: string[];
  onToggleFocusArea: (areaId: string) => void;
  onStartAnalysis: () => void;
  hasSelectedDocument: boolean;
}

export function FindInsightsConfig({
  focusAreas,
  selectedFocusAreas,
  onToggleFocusArea,
  onStartAnalysis,
  hasSelectedDocument,
}: FindInsightsConfigProps) {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-foreground flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-background" />
          </div>
          <div>
            <h3 className="font-semibold">Find Insights</h3>
            <p className="text-sm text-muted-foreground">Quick decision making</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium">Focus Areas (optional)</Label>
        <p className="text-xs text-muted-foreground -mt-1">
          Select what you want to prioritize in the analysis
        </p>
        <div className="space-y-2">
          {focusAreas.map((area) => {
            const Icon = area.icon;
            const isSelected = selectedFocusAreas.includes(area.id);
            return (
              <button
                key={area.id}
                onClick={() => onToggleFocusArea(area.id)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left",
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border/60 hover:border-foreground/20 hover:bg-muted/30"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                    isSelected ? "bg-primary/20" : "bg-muted"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      isSelected ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{area.label}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {area.description}
                  </p>
                </div>
                <div
                  className={cn(
                    "w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                    isSelected
                      ? "border-primary bg-primary"
                      : "border-muted-foreground/30"
                  )}
                >
                  {isSelected && (
                    <CheckCircle2 className="h-3 w-3 text-primary-foreground" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <Button
        onClick={onStartAnalysis}
        disabled={!hasSelectedDocument}
        className="w-full h-11"
        size="lg"
      >
        {hasSelectedDocument ? (
          <>
            Analyze
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        ) : (
          "Select a document first"
        )}
      </Button>
    </div>
  );
}

