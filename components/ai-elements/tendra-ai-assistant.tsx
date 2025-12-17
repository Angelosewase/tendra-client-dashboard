"use client";

import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  FileText,
  TrendingUp,
  Users,
  Upload,
  X,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Folder,
  File,
  Clock,
} from "lucide-react";
import {
  ChainOfThought,
  ChainOfThoughtHeader,
  ChainOfThoughtContent,
  ChainOfThoughtStep,
} from "@/components/ai-elements/chain-of-thought";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useBusinessDocuments } from "@/hooks/use-business-documents";

interface AIAction {
  id: string;
  name: string;
  icon: React.ElementType;
  subActions: string[];
  description: string;
  gradient: string;
  iconBg: string;
  iconColor: string;
}

const aiActions: AIAction[] = [
  {
    id: "analyze-document",
    name: "Analyze Documents",
    icon: FileText,
    subActions: ["Parse & Extract", "Gap Analysis", "Compliance Check"],
    description: "Extract structured data from tender PDFs, identify requirements, find gaps in your proposal, and check compliance with submission guidelines.",
    gradient: "from-muted/40 via-muted/30 to-muted/20",
    iconBg: "bg-gradient-to-br from-foreground/80 to-foreground/60",
    iconColor: "text-background",
  },
  {
    id: "find-insights",
    name: "Find Insights",
    icon: TrendingUp,
    subActions: ["Pattern Match", "Similarity Search", "Scoring Decoder"],
    description: "Discover patterns from past tenders, find similar opportunities, and decode scoring criteria to understand what evaluators prioritize most.",
    gradient: "from-muted/40 via-muted/30 to-muted/20",
    iconBg: "bg-gradient-to-br from-foreground/80 to-foreground/60",
    iconColor: "text-background",
  },
  
];

type AssistantState =
  | "initial" // Showing actions
  | "file-selection" // Action selected, waiting for file
  | "processing" // File uploaded, processing
  | "complete"; // Processing complete, show results

interface Document {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  size: string;
}

export function TendraAIAssistant() {
  const router = useRouter();
  const { 
    documents: businessDocuments, 
    isLoading: isLoadingDocuments, 
    error: documentsError,
    uploadFile: uploadBusinessFile,
    isUploading: isUploadingFile,
    refetch: refetchDocuments
  } = useBusinessDocuments();
  const [state, setState] = useState<AssistantState>("initial");
  const [selectedAction, setSelectedAction] = useState<AIAction | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [processingStep, setProcessingStep] = useState(0);
  const [resultId, setResultId] = useState<string | null>(null);
  const [fileSelectionMode, setFileSelectionMode] = useState<"upload" | "existing">("upload");
  const timeoutIdsRef = useRef<NodeJS.Timeout[]>([]);

  const handleActionSelect = (action: AIAction) => {
    setSelectedAction(action);
    setState("file-selection");
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In "upload" mode, upload the file to storage and Convex first
      if (fileSelectionMode === "upload") {
        try {
          await uploadBusinessFile(file, "Supporting");
          // Refetch documents to show the newly uploaded file
          refetchDocuments();
          // After upload, select the file for processing
          setSelectedFile(file);
          setSelectedDocument(null);
          setState("processing");
          startProcessing();
        } catch (error) {
          // Error is already handled in the hook
          return;
        }
      } else {
        // In "existing" mode, this shouldn't happen (user selects from list)
        // But if it does, just select the file
        setSelectedFile(file);
        setSelectedDocument(null);
        setState("processing");
        startProcessing();
      }
    }
  };

  const handleDocumentSelect = (document: Document) => {
    setSelectedDocument(document);
    setSelectedFile(null);
    setState("processing");
    startProcessing();
  };

  const startProcessing = () => {
    // Clear any existing timeouts first
    clearAllTimeouts();
    
    // Simulate processing steps
    setProcessingStep(0);
    const processingSteps = getProcessingSteps();
    const totalSteps = processingSteps.length;

    const steps = Array.from({ length: totalSteps }, (_, i) => ({
      delay: (i + 1) * 800,
      step: i + 1,
    }));

    steps.forEach(({ delay, step }) => {
      const timeoutId = setTimeout(() => {
        setProcessingStep(step);
        if (step === totalSteps) {
          // Generate a mock result ID
          const mockResultId = Math.random().toString(36).substring(7);
          setResultId(mockResultId);
          setState("complete");
          
          // Auto-redirect to agent page with results after a short delay
          setTimeout(() => {
            handleViewResults();
          }, 1000);
        }
      }, delay);
      timeoutIdsRef.current.push(timeoutId);
    });
  };

  const clearAllTimeouts = () => {
    timeoutIdsRef.current.forEach((timeoutId) => {
      clearTimeout(timeoutId);
    });
    timeoutIdsRef.current = [];
  };

  const handleReset = () => {
    // Clear all pending timeouts before resetting state
    clearAllTimeouts();
    setState("initial");
    setSelectedAction(null);
    setSelectedFile(null);
    setSelectedDocument(null);
    setProcessingStep(0);
    setResultId(null);
    setFileSelectionMode("upload");
  };

  // Cleanup effect to clear timeouts on unmount
  useEffect(() => {
    return () => {
      clearAllTimeouts();
    };
  }, []);

  const handleViewResults = () => {
    // Generate sample markdown content based on action
    const sampleMarkdown = getSampleMarkdownContent();
    
    // Build URL with results and document info
    const params = new URLSearchParams();
    params.set("result", encodeURIComponent(sampleMarkdown));
    params.set("action", selectedAction?.id || "");
    
    if (selectedDocument) {
      params.set("documentId", selectedDocument.id);
      params.set("documentName", selectedDocument.name);
    } else if (selectedFile) {
      params.set("documentName", selectedFile.name);
    }
    
    router.push(`/agent?${params.toString()}`);
  };

  const getSampleMarkdownContent = (): string => {
    if (!selectedAction) return "";
    
    if (selectedAction.id === "analyze-document") {
      return `# Document Analysis Results

## Executive Summary

This comprehensive analysis of the document reveals key insights and actionable recommendations.

## Key Findings

### Document Structure
- **Document Type**: Tender/RFP
- **Total Pages**: 45
- **Sections Identified**: 8 major sections

### Requirements Analysis
- **Mandatory Requirements**: 12 identified
- **Optional Requirements**: 6 identified
- **Compliance Score**: 88%

### Key Sections
1. **Eligibility Criteria**
   - Business registration required (3+ years)
   - Minimum annual turnover: $1M
   - Industry experience: 5+ years

2. **Technical Requirements**
   - Modern web-based solution
   - 99.9% uptime requirement
   - ISO 27001 security compliance

3. **Financial Terms**
   - Budget range: $500K - $750K
   - Payment: 30% upfront, 70% on completion
   - Project duration: 12-18 months

## Gap Analysis

### Strengths
✅ Strong technical capabilities match requirements
✅ Proven track record in similar projects
✅ Adequate financial resources

### Gaps Identified
⚠️ Additional compliance certifications needed
⚠️ Enhanced documentation required
⚠️ Expanded reference portfolio recommended

## Recommendations

1. **Immediate Actions**:
   - Obtain missing certifications
   - Prepare detailed technical documentation
   - Compile comprehensive project portfolio

2. **Strategic Approach**:
   - Emphasize unique value propositions
   - Highlight innovation and efficiency
   - Showcase relevant case studies

## Next Steps

- Review detailed requirements checklist
- Prepare compliance documentation package
- Initiate stakeholder engagement process
- Schedule technical review meeting
`;
    }
    
    if (selectedAction.id === "find-insights") {
      return `# Insights Analysis Results

## Pattern Analysis

### Historical Patterns Identified
- **Similar Tenders**: 8 found in database
- **Success Rate**: 75% for similar projects
- **Average Budget**: $650,000

### Key Insights

#### Budget Patterns
- Most successful proposals: $600K - $700K range
- Budget allocation trends:
  - Personnel: 55-65%
  - Equipment: 20-30%
  - Materials: 10-20%

#### Timeline Patterns
- Average project duration: 14 months
- Critical success factor: Early milestone completion
- Risk indicator: Projects over 18 months show 40% delay rate

#### Scoring Criteria Insights
Based on similar tenders, evaluators prioritize:
1. **Technical Approach** (30% weight)
   - Innovation and efficiency
   - Scalability and maintainability
   - Security and compliance

2. **Team Experience** (25% weight)
   - Relevant project portfolio
   - Team qualifications
   - Industry certifications

3. **Value Proposition** (25% weight)
   - Cost-effectiveness
   - Timeline adherence
   - Quality assurance

4. **Compliance** (20% weight)
   - Regulatory adherence
   - Documentation completeness
   - Risk management

## Recommendations

### High-Impact Actions
1. **Emphasize Technical Innovation**: Highlight unique technical approaches
2. **Showcase Relevant Experience**: Prioritize similar project case studies
3. **Optimize Budget Allocation**: Align with successful proposal patterns
4. **Strengthen Compliance**: Ensure all documentation is comprehensive

### Risk Mitigation
- Build 2-month buffer into timeline
- Prepare contingency plans for resource gaps
- Early engagement with key stakeholders

## Competitive Analysis

### Strengths vs. Competitors
- ✅ Strong technical team
- ✅ Proven delivery track record
- ✅ Competitive pricing structure

### Areas to Strengthen
- Additional industry certifications
- Enhanced risk management documentation
- Expanded reference portfolio
`;
    }
    
    return `# Analysis Results

## Summary

Analysis completed successfully for ${selectedFile?.name || selectedDocument?.name || "the document"}.

## Key Findings

- Analysis type: ${selectedAction.name}
- Status: Complete
- Ready for detailed review

## Next Steps

1. Review detailed findings
2. Prepare response documentation
3. Submit proposal
`;
  };

  const getProcessingSteps = () => {
    if (!selectedAction) return [];
    
    const stepMap: Record<string, string[]> = {
      "analyze-document": [
        "Uploading document...",
        "Extracting text and structure...",
        "Identifying requirements and gaps...",
        "Checking compliance...",
        "Generating analysis report...",
      ],
      "find-insights": [
        "Analyzing tender characteristics...",
        "Searching historical patterns...",
        "Matching similar tenders...",
        "Decoding scoring criteria...",
        "Generating insights...",
      ],
      "plan-resources": [
        "Analyzing resource requirements...",
        "Checking team capacity...",
        "Calculating timeline...",
        "Assessing deadline risk...",
        "Generating plan...",
      ],
    };

    return stepMap[selectedAction.id] || [
      "Processing document...",
      "Analyzing content...",
      "Generating insights...",
      "Finalizing results...",
    ];
  };

  return (
    <Card className=" border-none shadow-none relative overflow-hidden  p-0 h-full bg-transparent  ">
      <CardHeader className="p-0 -mb-4 relative pl-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Sparkles className="h-5 w-5 text-foreground/70" />
            <div className="absolute inset-0 bg-foreground/10 blur-xl rounded-full" />
          </div>
          <CardTitle className="text-xl font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            Tendra Agent
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 p-0 mt-6 relative">
        {state === "initial" && (
          <div className="space-y-3">
            <p className=" text-muted-foreground mb-2 ml-4  ">
              Select an action to get started
            </p>
            <div className="space-y-3 max-h-[600px]   overflow-y-auto  p-4 ">
              {aiActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <div
                    key={action.id}
                    className={cn(
                      "w-full relative group rounded-xl border border-border/50 overflow-hidden transition-all duration-300 shadow",
                      "border-foreground/30 shadow-md shadow-black/5 bg-card"
                    )}
                  >
                    <div className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300",
                          "bg-muted/50 group-hover:bg-muted"
                        )}>
                          <Icon className="h-5 w-5 text-foreground/70" />
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="font-semibold text-sm text-foreground group-hover:text-foreground/90 transition-colors">
                              {action.name}
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-1" />
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {action.subActions.map((subAction, idx) => (
                              <Badge
                                key={idx}
                                variant="secondary"
                                className="text-xs px-2 py-0.5 bg-background/60 backdrop-blur-sm border-border/50"
                              >
                                {subAction}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      {/* Expanded description */}
                      <div className="max-h-48 overflow-hidden transition-all duration-300 ease-in-out space-y-3 opacity-100">
                        <div className="pt-2 border-t border-border/50">
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {action.description}
                          </p>
                        </div>
                        <Button
                          onClick={() => handleActionSelect(action)}
                          size="sm"
                          className="w-full text-xs"
                          variant="default"
                        >
                          Try it now
                          <ArrowRight className="ml-2 h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-foreground/0 via-foreground/0 to-foreground/3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {state === "file-selection" && selectedAction && (
          <div className="space-y-4 p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-medium text-sm mb-2">
                  {selectedAction.name}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAction.subActions.map((subAction, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="text-xs px-2 py-0.5"
                    >
                      {subAction}
                    </Badge>
                  ))}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-8 w-8 p-0 ml-2"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              {/* Tab Navigation - Joined Buttons */}
              <div className="flex">
                <button
                  onClick={() => setFileSelectionMode("upload")}
                  className={cn(
                    "flex items-center gap-2 text-sm font-semibold transition-all py-2 px-4 duration-200 border border-border rounded-l-lg",
                    fileSelectionMode === "upload"
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Upload className="h-4 w-4" />
                  <span>Upload New</span>
                </button>
                <button
                  onClick={() => setFileSelectionMode("existing")}
                  className={cn(
                    "flex items-center gap-2 text-sm font-semibold transition-all py-2 px-4 duration-200 border border-border border-l-0 rounded-r-lg -ml-px",
                    fileSelectionMode === "existing"
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Folder className="h-4 w-4" />
                  <span>Choose Existing</span>
                </button>
              </div>

              {/* Tab Content */}
              <div className="mt-4">
                {fileSelectionMode === "upload" && (
                  <div className="space-y-2">
                    <Label htmlFor="file-upload" className="text-sm font-medium">
                      Select Document
                    </Label>
                    <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-foreground/30 transition-colors flex items-center justify-center ">
                      <Label htmlFor="file-upload" className="cursor-pointer">
                        <div className="flex flex-col items-center gap-2">
                          <Upload className="w-8 h-8 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              Click to upload or drag and drop
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              PDF, DOC, DOCX (Max 10MB)
                            </p>
                          </div>
                        </div>
                      </Label>
                      <input
                        id="file-upload"
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileSelect}
                        disabled={isUploadingFile}
                      />
                      {isUploadingFile && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Uploading...
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {fileSelectionMode === "existing" && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Select from Existing Documents
                    </Label>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {isLoadingDocuments ? (
                        <div className="border border-border rounded-lg p-6 text-center">
                          <Folder className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">
                            Loading documents...
                          </p>
                        </div>
                      ) : documentsError ? (
                        <div className="border border-border rounded-lg p-6 text-center">
                          <Folder className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">
                            Failed to load documents
                          </p>
                        </div>
                      ) : businessDocuments.length === 0 ? (
                        <div className="border border-border rounded-lg p-6 text-center">
                          <Folder className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">
                            No documents available
                          </p>
                        </div>
                      ) : (
                        businessDocuments.map((document) => (
                          <button
                            key={document.id}
                            onClick={() => handleDocumentSelect(document)}
                            className={cn(
                              "w-full flex items-center gap-3 p-3 rounded-lg border border-border",
                              "hover:border-foreground/30 hover:bg-muted/50 transition-all duration-200",
                              "text-left group"
                            )}
                          >
                            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                              <File className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate group-hover:text-foreground/90 transition-colors">
                                {document.name}
                              </div>
                              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                <span>{document.type}</span>
                                <span>•</span>
                                <span>{document.size}</span>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  <span>{document.uploadedAt}</span>
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {state === "processing" && selectedAction && (selectedFile || selectedDocument) && (
          <div className="space-y-4 p-4 ">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-sm">
                  {selectedAction.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Processing: {selectedFile?.name || selectedDocument?.name}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <ChainOfThought defaultOpen={true}>
              <ChainOfThoughtHeader>
                Processing Document
              </ChainOfThoughtHeader>
              <ChainOfThoughtContent>
                {getProcessingSteps().map((step, index) => (
                  <ChainOfThoughtStep
                    key={index}
                    label={step}
                    status={
                      index < processingStep
                        ? "complete"
                        : index === processingStep
                        ? "active"
                        : "pending"
                    }
                  />
                ))}
              </ChainOfThoughtContent>
            </ChainOfThought>
          </div>
        )}

        {state === "complete" && selectedAction && (selectedFile || selectedDocument) && resultId && (
          <div className="space-y-4 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-sm">
                  {selectedAction.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Processed: {selectedFile?.name || selectedDocument?.name}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <ChainOfThought defaultOpen={true}>
              <ChainOfThoughtHeader>
                Processing Complete
              </ChainOfThoughtHeader>
              <ChainOfThoughtContent>
                {getProcessingSteps().map((step, index) => (
                  <ChainOfThoughtStep
                    key={index}
                    label={step}
                    status="complete"
                  />
                ))}
              </ChainOfThoughtContent>
            </ChainOfThought>

            <div className="rounded-lg border bg-muted/50 p-4 space-y-3 mt-auto">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500">
                  Complete
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Redirecting to results...
                </span>
              </div>

              <Button
                onClick={handleViewResults}
                className="w-full"
                size="sm"
              >
                View Results
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

