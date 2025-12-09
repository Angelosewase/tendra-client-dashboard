"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  FileText,
  Download,
  ZoomIn,
  ZoomOut,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Target,
} from "lucide-react";
import {
  ChainOfThought,
  ChainOfThoughtHeader,
  ChainOfThoughtContent,
  ChainOfThoughtStep,
} from "@/components/ai-elements/chain-of-thought";
import { cn } from "@/lib/utils";

// Mock data - replace with actual API calls
const mockAnalysisResults = {
  summary: "This document has been analyzed for compliance, requirements, and gaps.",
  compliance: {
    status: "compliant",
    score: 85,
    issues: [
      {
        type: "warning",
        message: "Missing signature on page 3",
      },
      {
        type: "error",
        message: "Deadline format inconsistent",
      },
    ],
  },
  requirements: [
    {
      id: "1",
      title: "Technical Specifications",
      status: "met",
      description: "All technical requirements are addressed",
    },
    {
      id: "2",
      title: "Financial Documentation",
      status: "partial",
      description: "Some financial documents are missing",
    },
    {
      id: "3",
      title: "Legal Compliance",
      status: "met",
      description: "All legal requirements are satisfied",
    },
  ],
  recommendedActions: [
    {
      id: "1",
      title: "Add missing signature",
      priority: "high",
      description: "Document requires signature on page 3",
    },
    {
      id: "2",
      title: "Standardize deadline format",
      priority: "medium",
      description: "Ensure all deadlines follow the same format",
    },
    {
      id: "3",
      title: "Complete financial documentation",
      priority: "high",
      description: "Add missing financial statements",
    },
  ],
  processingSteps: [
    "Document uploaded and parsed",
    "Text extraction completed",
    "Requirements identified",
    "Compliance check performed",
    "Gap analysis completed",
    "Recommendations generated",
  ],
};

export default function DocResultsPage() {
  const params = useParams();
  const router = useRouter();
  const docId = params.id as string;
  const [zoomLevel, setZoomLevel] = useState(100);

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 10, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 10, 50));
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="h-8"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Document Analysis</span>
            <span className="text-sm text-muted-foreground">•</span>
            <span className="text-sm text-muted-foreground">{docId}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomOut}
            disabled={zoomLevel <= 50}
            className="h-8"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground min-w-[3rem] text-center">
            {zoomLevel}%
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomIn}
            disabled={zoomLevel >= 200}
            className="h-8"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Content - 75:25 Split */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Side - Document Viewer (75%) */}
        <div className="w-[70%] border-r border-border overflow-auto">
          <div className="p-6">
            <div
              className="mx-auto"
              style={{
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: "top center",
                width: `${100 / (zoomLevel / 100)}%`,
              }}
            >
              {/* Document Viewer Placeholder */}
              <div className="bg-background border border-border rounded-lg p-8 min-h-[800px]">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-6">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <h2 className="text-lg font-semibold">Document Preview</h2>
                  </div>
                  
                  {/* Mock document content */}
                  <div className="space-y-6 prose prose-sm max-w-none">
                    <div>
                      <h3 className="text-base font-semibold mb-2">
                        Document Title
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        This is a placeholder for the document viewer. In a real
                        implementation, this would display the actual PDF or
                        document content using a library like react-pdf or
                        similar.
                      </p>
                    </div>
                    
                    <div className="border-t border-border pt-4">
                      <h4 className="text-sm font-semibold mb-2">Section 1</h4>
                      <p className="text-sm text-muted-foreground">
                        Document content would be rendered here with proper
                        formatting, page breaks, and interactive elements.
                      </p>
                    </div>
                    
                    <div className="border-t border-border pt-4">
                      <h4 className="text-sm font-semibold mb-2">Section 2</h4>
                      <p className="text-sm text-muted-foreground">
                        The document viewer would support scrolling, zooming,
                        page navigation, and text selection.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - AI Results (25%) */}
        <div className="w-[30%] flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* AI Results Header */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Sparkles className="h-4 w-4 text-foreground/70" />
                <div className="absolute inset-0 bg-foreground/10 blur-xl rounded-full" />
              </div>
              <h3 className="text-sm font-semibold">AI Analysis Results</h3>
            </div>

            {/* Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Summary
              </h4>
              <p className="text-xs text-foreground leading-relaxed">
                {mockAnalysisResults.summary}
              </p>
            </div>

            {/* Compliance Status */}
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Compliance Status
              </h4>
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs",
                    mockAnalysisResults.compliance.status === "compliant"
                      ? "bg-green-500/10 text-green-600 border-green-500"
                      : "bg-red-500/10 text-red-600 border-red-500"
                  )}
                >
                  {mockAnalysisResults.compliance.score}% Compliant
                </Badge>
              </div>
              {mockAnalysisResults.compliance.issues.length > 0 && (
                <div className="space-y-1.5 mt-2">
                  {mockAnalysisResults.compliance.issues.map((issue, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs p-2 rounded border border-border/50"
                    >
                      {issue.type === "error" ? (
                        <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-3 w-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                      )}
                      <span className="text-muted-foreground">{issue.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Requirements */}
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Requirements
              </h4>
              <div className="space-y-2">
                {mockAnalysisResults.requirements.map((req) => (
                  <div
                    key={req.id}
                    className="p-2 rounded border border-border/50 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">{req.title}</span>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-xs",
                          req.status === "met"
                            ? "bg-green-500/10 text-green-600"
                            : "bg-yellow-500/10 text-yellow-600"
                        )}
                      >
                        {req.status === "met" ? "Met" : "Partial"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {req.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Actions */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-3 w-3 text-foreground/70" />
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Recommended Actions
                </h4>
              </div>
              <div className="space-y-2">
                {mockAnalysisResults.recommendedActions.map((action) => (
                  <button
                    key={action.id}
                    className="w-full text-left p-2 rounded border border-border/50 hover:border-foreground/30 transition-all duration-200 group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-xs font-medium flex-1">
                        {action.title}
                      </span>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs flex-shrink-0",
                          action.priority === "high"
                            ? "bg-red-500/10 text-red-600 border-red-500"
                            : "bg-yellow-500/10 text-yellow-600 border-yellow-500"
                        )}
                      >
                        {action.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {action.description}
                    </p>
                    <ChevronRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chain of Thought - Bottom */}
          <div className="border-t border-border p-4">
            <ChainOfThought defaultOpen={true}>
              <ChainOfThoughtHeader>
                Analysis Process
              </ChainOfThoughtHeader>
              <ChainOfThoughtContent>
                {mockAnalysisResults.processingSteps.map((step, index) => (
                  <ChainOfThoughtStep
                    key={index}
                    label={step}
                    status="complete"
                  />
                ))}
              </ChainOfThoughtContent>
            </ChainOfThought>
          </div>
        </div>
      </div>
    </div>
  );
}
