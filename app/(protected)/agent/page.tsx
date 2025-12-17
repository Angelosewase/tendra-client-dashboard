"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  TrendingUp,
  Upload,
  ArrowRight,
  Folder,
  File,
  Clock,
  CheckCircle2,
  Circle,
  Loader2,
  Zap,
  Target,
  Shield,
  Search,
  Calendar,
  ArrowLeft,
  DollarSign,
  AlertTriangle,
  ListChecks,
  Sparkles,
  FileSearch,
  ClipboardCheck,
  Wrench,
  FileCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ==================== TYPES ====================

interface AIAction {
  id: "find-insights" | "analyze-document";
  name: string;
  icon: React.ElementType;
  description: string;
  tagline: string;
  whenToUse: string;
}

interface FocusArea {
  id: string;
  label: string;
  icon: React.ElementType;
  description: string;
}

interface AnalysisType {
  id: string;
  label: string;
  icon: React.ElementType;
  description: string;
}

interface Document {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  size: string;
}

type AssistantState = "initial" | "document-selection" | "workspace" | "processing" | "complete";

// ==================== DATA ====================

const aiActions: AIAction[] = [
  {
    id: "find-insights",
    name: "Find Insights",
    icon: Sparkles,
    description: "Get a quick overview to decide if a tender is worth pursuing.",
    tagline: "Quick Decision Making",
    whenToUse: "When you want a fast go/no-go decision",
  },
  {
    id: "analyze-document",
    name: "Analyze Document",
    icon: FileSearch,
    description: "Deep dive analysis for comprehensive understanding of a tender.",
    tagline: "Deep Dive Analysis",
    whenToUse: "When you're seriously considering bidding",
  },
];

const focusAreas: FocusArea[] = [
  { id: "budget", label: "Budget", icon: DollarSign, description: "Financial requirements and constraints" },
  { id: "timeline", label: "Timeline", icon: Calendar, description: "Key dates and deadlines" },
  { id: "risks", label: "Risks", icon: AlertTriangle, description: "Potential issues and challenges" },
  { id: "requirements", label: "Requirements", icon: ListChecks, description: "Essential criteria to meet" },
];

const analysisTypes: AnalysisType[] = [
  { id: "comprehensive", label: "Comprehensive", icon: FileSearch, description: "Full analysis of all aspects" },
  { id: "quick", label: "Quick", icon: Zap, description: "Essential highlights only" },
  { id: "eligibility", label: "Eligibility Check", icon: ClipboardCheck, description: "Verify if you qualify" },
  { id: "technical", label: "Technical Requirements", icon: Wrench, description: "Technical specs and needs" },
  { id: "financial", label: "Financial Analysis", icon: DollarSign, description: "Budget and pricing details" },
  { id: "compliance", label: "Compliance Check", icon: Shield, description: "Regulatory requirements" },
];

const mockDocuments: Document[] = [
  { id: "1", name: "Infrastructure_Development_Proposal.pdf", type: "PDF", uploadedAt: "2 days ago", size: "2.4 MB" },
  { id: "2", name: "Tender_Requirements_2024.docx", type: "DOCX", uploadedAt: "1 week ago", size: "1.8 MB" },
  { id: "3", name: "Healthcare_Equipment_Supply.doc", type: "DOC", uploadedAt: "2 weeks ago", size: "3.1 MB" },
  { id: "4", name: "IT_Services_Contract.pdf", type: "PDF", uploadedAt: "3 weeks ago", size: "4.2 MB" },
  { id: "5", name: "Construction_Bid_Documents.pdf", type: "PDF", uploadedAt: "1 month ago", size: "5.6 MB" },
  { id: "6", name: "Software_Licensing_Agreement.docx", type: "DOCX", uploadedAt: "1 month ago", size: "890 KB" },
];

// ==================== COMPONENT ====================

export default function AgentPage() {
  const [state, setState] = useState<AssistantState>("initial");
  const [selectedAction, setSelectedAction] = useState<AIAction | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [processingStep, setProcessingStep] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Find Insights specific state
  const [selectedFocusAreas, setSelectedFocusAreas] = useState<string[]>(["budget", "timeline"]);
  
  // Analyze Document specific state
  const [selectedAnalysisType, setSelectedAnalysisType] = useState<string>("comprehensive");
  const [customQuestions, setCustomQuestions] = useState("");
  
  const timeoutIdsRef = useRef<NodeJS.Timeout[]>([]);

  const filteredDocuments = mockDocuments.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleActionSelect = (action: AIAction) => {
    setSelectedAction(action);
    setState("document-selection");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setSelectedDocument(null);
      // Only transition to workspace if we're in document-selection state
      if (state === "document-selection") {
        setState("workspace");
      }
    }
  };

  const handleDocumentSelect = (document: Document) => {
    setSelectedDocument(document);
    setSelectedFile(null);
    setState("workspace");
  };

  const toggleFocusArea = (areaId: string) => {
    setSelectedFocusAreas((prev) =>
      prev.includes(areaId)
        ? prev.filter((id) => id !== areaId)
        : [...prev, areaId]
    );
  };

  const handleStartAnalysis = () => {
    if (!selectedFile && !selectedDocument) return;
    setState("processing");
    startProcessing();
  };

  const startProcessing = () => {
    clearAllTimeouts();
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
          setState("complete");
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
    clearAllTimeouts();
    setState("initial");
    setSelectedAction(null);
    setSelectedFile(null);
    setSelectedDocument(null);
    setProcessingStep(0);
    setSearchQuery("");
    setSelectedFocusAreas(["budget", "timeline"]);
    setSelectedAnalysisType("comprehensive");
    setCustomQuestions("");
  };

  const handleNewAnalysis = () => {
    setSelectedFile(null);
    setSelectedDocument(null);
    setProcessingStep(0);
    setState("workspace");
  };

  useEffect(() => {
    return () => {
      clearAllTimeouts();
    };
  }, []);

  const getProcessingSteps = () => {
    if (!selectedAction) return [];

    if (selectedAction.id === "find-insights") {
      const steps = ["Reading document..."];
      if (selectedFocusAreas.includes("budget")) steps.push("Analyzing budget constraints...");
      if (selectedFocusAreas.includes("timeline")) steps.push("Extracting key deadlines...");
      if (selectedFocusAreas.includes("risks")) steps.push("Identifying potential risks...");
      if (selectedFocusAreas.includes("requirements")) steps.push("Scanning requirements...");
      steps.push("Generating insights...");
      return steps;
    }

    if (selectedAction.id === "analyze-document") {
      const typeLabels: Record<string, string[]> = {
        comprehensive: [
          "Reading document...",
          "Extracting eligibility criteria...",
          "Analyzing technical requirements...",
          "Evaluating financial aspects...",
          "Checking compliance requirements...",
          "Generating comprehensive report...",
        ],
        quick: [
          "Reading document...",
          "Extracting key points...",
          "Generating summary...",
        ],
        eligibility: [
          "Reading document...",
          "Extracting eligibility criteria...",
          "Checking qualifications...",
          "Generating eligibility report...",
        ],
        technical: [
          "Reading document...",
          "Extracting technical specifications...",
          "Analyzing requirements...",
          "Generating technical report...",
        ],
        financial: [
          "Reading document...",
          "Extracting budget information...",
          "Analyzing pricing requirements...",
          "Generating financial report...",
        ],
        compliance: [
          "Reading document...",
          "Extracting compliance requirements...",
          "Checking regulatory standards...",
          "Generating compliance report...",
        ],
      };
      return typeLabels[selectedAnalysisType] || typeLabels.comprehensive;
    }

    return ["Processing...", "Analyzing...", "Finalizing..."];
  };

  const getAnalysisTypeInfo = () => {
    return analysisTypes.find((t) => t.id === selectedAnalysisType);
  };

  return (
    <div className=" bg-background flex flex-col">
      <main className="flex-1">
        {/* Initial State - Action Selection */}
        {state === "initial" && (
          <div className="h-[calc(100vh-8rem)] flex  items-center justify-center p-6">
            <div className="w-full max-w-3xl">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-semibold mb-2">What would you like to do?</h2>
                <p className="text-muted-foreground">
                  Choose an action based on where you are in your tender evaluation
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {aiActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      onClick={() => handleActionSelect(action)}
                      className={cn(
                        "group text-left rounded-xl border border-border/60 bg-card p-6 transition-all duration-200",
                        "hover:border-foreground/20 hover:shadow-lg hover:-translate-y-0.5",
                        "focus:outline-none focus:ring-2 focus:ring-primary/20"
                      )}
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-muted/70 flex items-center justify-center group-hover:bg-foreground transition-colors flex-shrink-0">
                          <Icon className="h-6 w-6 text-foreground/70 group-hover:text-background transition-colors" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold mb-1">{action.name}</h3>
                          <Badge variant="secondary" className="text-xs">
                            {action.tagline}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {action.description}
                      </p>
                      <p className="text-xs text-muted-foreground/70 flex items-center gap-1.5">
                        <Target className="h-3.5 w-3.5" />
                        {action.whenToUse}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* User Journey Hint */}
              <div className="mt-8 p-4 rounded-xl bg-muted/30 border border-border/40">
                <p className="text-sm text-muted-foreground text-center">
                  <span className="font-medium text-foreground">Typical journey:</span>{" "}
                  Upload tender → <span className="text-foreground">Find Insights</span> (go/no-go) → 
                  <span className="text-foreground"> Analyze Document</span> (deep dive)
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Document Selection State - Full Width Document List */}
        {state === "document-selection" && selectedAction && (
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-border/60 flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleReset}
                className="h-9 w-9 rounded-lg"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h3 className="font-medium">{selectedAction.name}</h3>
                <p className="text-xs text-muted-foreground">Select a document to analyze</p>
              </div>
            </div>

            <div className="flex-1 overflow-hidden p-6">
              <div className="max-w-2xl mx-auto h-full flex flex-col">
                {/* Search */}
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search documents..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 h-10"
                    />
                  </div>
                </div>

                {/* Upload Area */}
                <div className="mb-4">
                  <label
                    htmlFor="file-upload-selection"
                    className="flex items-center gap-3 p-4 rounded-lg border border-dashed border-border hover:border-foreground/30 hover:bg-muted/30 transition-colors cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                      <Upload className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Upload new file</p>
                      <p className="text-xs text-muted-foreground">PDF, DOC, DOCX up to 10MB</p>
                    </div>
                  </label>
                  <input
                    id="file-upload-selection"
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                  />
                </div>

                {/* Document List */}
                <ScrollArea className="flex-1">
                  <div className="space-y-2">
                    {filteredDocuments.length === 0 ? (
                      <div className="py-12 text-center">
                        <Folder className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No documents found</p>
                      </div>
                    ) : (
                      filteredDocuments.map((doc) => (
                        <button
                          key={doc.id}
                          onClick={() => handleDocumentSelect(doc)}
                          className="w-full flex items-center gap-3 p-4 rounded-lg border border-border/60 hover:border-foreground/20 hover:bg-muted/30 transition-all text-left"
                        >
                          <div className="w-12 h-12 rounded-lg bg-muted/70 flex items-center justify-center flex-shrink-0">
                            <File className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{doc.name}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              <span>{doc.type}</span>
                              <span>•</span>
                              <span>{doc.size}</span>
                              <span>•</span>
                              <Clock className="h-3 w-3" />
                              <span>{doc.uploadedAt}</span>
                            </div>
                          </div>
                          <ArrowRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                        </button>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </div>
        )}

        {/* Workspace State - Split Panel */}
        {(state === "workspace" || state === "processing" || state === "complete") && selectedAction && (
          <div className="h-full flex">
            {/* Left Panel - Document Selection */}
            <div className=" flex-shrink-0 border-r border-border/60 flex flex-col bg-card/30">
              {/* Back button and title */}
              <div className="p-4 border-b border-border/60 flex items-center gap-3">
                {state === "processing" ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      clearAllTimeouts();
                      setState("workspace");
                      setProcessingStep(0);
                    }}
                    className="h-9 w-9 rounded-lg"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSelectedFile(null);
                      setSelectedDocument(null);
                      setState("document-selection");
                    }}
                    className="h-9 w-9 rounded-lg"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                )}
                <div>
                  <h3 className="font-medium">{selectedAction.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {state === "processing" ? "Analyzing..." : "Selected document"}
                  </p>
                </div>
              </div>

              {/* During processing, show only selected document */}
              {state === "processing" ? (
                <div className="p-4">
                  <div className="p-4 rounded-lg border border-primary/30 bg-primary/5">
                    {selectedFile ? (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <Upload className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(selectedFile.size / 1024 / 1024).toFixed(1)} MB
                          </p>
                        </div>
                      </div>
                    ) : selectedDocument ? (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <File className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{selectedDocument.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {selectedDocument.type} • {selectedDocument.size}
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : (
                <>
                  {/* Search - only in workspace state */}
                  <div className="p-4 border-b border-border/60">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search documents..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 h-10"
                      />
                    </div>
                  </div>

                  {/* Upload Area */}
                  <div className="p-4 border-b border-border/60">
                    <label
                      htmlFor="file-upload-workspace"
                      className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border hover:border-foreground/30 hover:bg-muted/30 transition-colors cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <Upload className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">Upload new file</p>
                        <p className="text-xs text-muted-foreground">PDF, DOC, DOCX up to 10MB</p>
                      </div>
                    </label>
                    <input
                      id="file-upload-workspace"
                      type="file"
                      className="hidden"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                    />
                  </div>

                  {/* Document List */}
                  <ScrollArea className="flex-1">
                    <div className="p-3 space-y-2">
                      {/* Selected File Indicator */}
                      {selectedFile && (
                        <div className="p-3 rounded-lg border border-primary/30 bg-primary/5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                              <Upload className="h-5 w-5 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                              <p className="text-xs text-muted-foreground">
                                Just uploaded • {(selectedFile.size / 1024 / 1024).toFixed(1)} MB
                              </p>
                            </div>
                            <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                          </div>
                        </div>
                      )}

                      {filteredDocuments.length === 0 ? (
                        <div className="py-12 text-center">
                          <Folder className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                          <p className="text-sm text-muted-foreground">No documents found</p>
                        </div>
                      ) : (
                        filteredDocuments.map((doc) => (
                          <button
                            key={doc.id}
                            onClick={() => handleDocumentSelect(doc)}
                            className={cn(
                              "w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left",
                              selectedDocument?.id === doc.id
                                ? "bg-primary/10 border border-primary/30"
                                : "hover:bg-muted/50"
                            )}
                          >
                            <div
                              className={cn(
                                "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                                selectedDocument?.id === doc.id ? "bg-primary/20" : "bg-muted/70"
                              )}
                            >
                              <File
                                className={cn(
                                  "h-5 w-5",
                                  selectedDocument?.id === doc.id ? "text-primary" : "text-muted-foreground"
                                )}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{doc.name}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                <span>{doc.type}</span>
                                <span>•</span>
                                <span>{doc.size}</span>
                                <span>•</span>
                                <Clock className="h-3 w-3" />
                                <span>{doc.uploadedAt}</span>
                              </div>
                            </div>
                            {selectedDocument?.id === doc.id && (
                              <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </>
              )}
            </div>

            {/* Right Panel - Configuration & Results */}
            <div className="flex-1 flex items-center  flex-col animate-in slide-in-from-right duration-300 ">
              <ScrollArea className="flex-1">
                <div className="p-6">
                  {/* Workspace - Configuration */}
                  {state === "workspace" && (
                    <div className="max-w-xl">
                      {/* Find Insights Configuration */}
                      {selectedAction.id === "find-insights" && (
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
                                    onClick={() => toggleFocusArea(area.id)}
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
                            onClick={handleStartAnalysis}
                            disabled={!selectedFile && !selectedDocument}
                            className="w-full h-11"
                            size="lg"
                          >
                            {selectedFile || selectedDocument ? (
                              <>
                                Analyze
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </>
                            ) : (
                              "Select a document first"
                            )}
                          </Button>
                        </div>
                      )}

                      {/* Analyze Document Configuration */}
                      {selectedAction.id === "analyze-document" && (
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
                                    onClick={() => setSelectedAnalysisType(type.id)}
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
                              onChange={(e) => setCustomQuestions(e.target.value)}
                              className="min-h-[100px] resize-none min-w-xl"
                            />
                            <p className="text-xs text-muted-foreground">
                              Add specific questions you want answered from the document
                            </p>
                          </div>

                          <Button
                            onClick={handleStartAnalysis}
                            disabled={!selectedFile && !selectedDocument}
                            className="w-full h-11"
                            size="lg"
                          >
                            {selectedFile || selectedDocument ? (
                              <>
                                Run Analysis
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </>
                            ) : (
                              "Select a document first"
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Processing State */}
                  {state === "processing" && (
                    <div className="space-y-4 max-w-lg mx-auto py-12">
                      <div className="text-center mb-8">
                        <Loader2 className="h-10 w-10 animate-spin mx-auto text-foreground mb-4" />
                        <p className="font-medium">
                          {selectedAction.id === "find-insights"
                            ? "Finding insights..."
                            : `Running ${getAnalysisTypeInfo()?.label.toLowerCase()} analysis...`}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {selectedFile?.name || selectedDocument?.name}
                        </p>
                      </div>

                      {getProcessingSteps().map((step, index) => {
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
                  )}

                  {/* Complete State - Placeholder for Results */}
                  {state === "complete" && (
                    <div className="max-w-lg mx-auto py-12 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mx-auto mb-5">
                        <CheckCircle2 className="h-8 w-8 text-green-500" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Analysis Complete</h3>
                      <p className="text-sm text-muted-foreground mb-6">
                        {selectedAction.id === "find-insights"
                          ? "Insights have been generated for your document."
                          : `${getAnalysisTypeInfo()?.label} analysis is ready.`}
                      </p>
                      <p className="text-xs text-muted-foreground mb-8 p-4 bg-muted/30 rounded-lg">
                        Results view coming soon...
                      </p>
                      <Button onClick={handleNewAnalysis} variant="outline">
                        Analyze Another Document
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
