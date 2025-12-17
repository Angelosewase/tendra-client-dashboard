import React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, FileSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnalysisType } from "./types";

interface AnalyzeDocumentConfigProps {
  analysisTypes: AnalysisType[];
  selectedAnalysisType: string;
  onAnalysisTypeChange: (typeId: string) => void;
  customQuestions: string;
  onCustomQuestionsChange: (questions: string) => void;
  onStartAnalysis: () => void;
  hasSelectedDocument: boolean;
}

export function AnalyzeDocumentConfig({
  analysisTypes,
  selectedAnalysisType,
  onAnalysisTypeChange,
  customQuestions,
  onCustomQuestionsChange,
  onStartAnalysis,
  hasSelectedDocument,
}: AnalyzeDocumentConfigProps) {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-foreground flex items-center justify-center">
            <FileSearch className="h-5 w-5 text-background" />
          </div>
          <div>
            <h3 className="font-semibold">Analyze Document</h3>
            <p className="text-sm text-muted-foreground">Deep dive analysis</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium">Analysis Type</Label>
        <div className="space-y-2">
          {analysisTypes.map((type) => {
            const Icon = type.icon;
            const isSelected = selectedAnalysisType === type.id;
            return (
              <button
                key={type.id}
                onClick={() => onAnalysisTypeChange(type.id)}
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
                  <p className="text-sm font-medium">{type.label}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {type.description}
                  </p>
                </div>
                <div
                  className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                    isSelected
                      ? "border-primary bg-primary"
                      : "border-muted-foreground/30"
                  )}
                >
                  {isSelected && (
                    <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium">Custom Questions (optional)</Label>
        <Textarea
          placeholder="e.g., What certifications are needed? What are the payment terms?"
          value={customQuestions}
          onChange={(e) => onCustomQuestionsChange(e.target.value)}
          className="min-h-[100px] resize-none min-w-xl"
        />
        <p className="text-xs text-muted-foreground">
          Add specific questions you want answered from the document
        </p>
      </div>

      <Button
        onClick={onStartAnalysis}
        disabled={!hasSelectedDocument}
        className="w-full h-11"
        size="lg"
      >
        {hasSelectedDocument ? (
          <>
            Run Analysis
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        ) : (
          "Select a document first"
        )}
      </Button>
    </div>
  );
}

