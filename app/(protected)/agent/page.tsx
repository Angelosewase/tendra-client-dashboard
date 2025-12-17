"use client";

import React, { useState, useRef, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import {
  ActionSelection,
  DocumentSelector,
  WorkspaceLayout,
  FindInsightsConfig,
  AnalyzeDocumentConfig,
  ProcessingView,
  CompleteView,
  aiActions,
  focusAreas,
  analysisTypes,
  type AIAction,
  type Document,
  type AssistantState,
} from "@/components/agent";
import { useBusinessDocuments } from "@/hooks/use-business-documents";

export default function AgentPage() {
  const searchParams = useSearchParams();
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
  const [searchQuery, setSearchQuery] = useState("");
  const [markdownContent, setMarkdownContent] = useState<string | undefined>(undefined);
  
  // Find Insights specific state
  const [selectedFocusAreas, setSelectedFocusAreas] = useState<string[]>(["budget", "timeline"]);
  
  // Analyze Document specific state
  const [selectedAnalysisType, setSelectedAnalysisType] = useState<string>("comprehensive");
  const [customQuestions, setCustomQuestions] = useState("");
  
  const timeoutIdsRef = useRef<NodeJS.Timeout[]>([]);

  // Handle URL params for redirect from tendra-ai-assistant
  useEffect(() => {
    const resultContent = searchParams.get("result");
    const actionId = searchParams.get("action");
    const documentId = searchParams.get("documentId");
    const documentName = searchParams.get("documentName");

    if (resultContent && actionId) {
      // Decode the markdown content from URL
      const decodedContent = decodeURIComponent(resultContent);
      setMarkdownContent(decodedContent);

      // Find and set the action
      const action = aiActions.find((a) => a.id === actionId);
      if (action) {
        setSelectedAction(action);
      }

      // Find and set the document if documentId is provided
      if (documentId) {
        const doc = businessDocuments.find((d) => d.id === documentId);
        if (doc) {
          setSelectedDocument(doc);
        } else if (documentName) {
          // If document not found but name provided, create a temporary document object
          setSelectedDocument({
            id: documentId,
            name: documentName,
            type: "Document",
            uploadedAt: "Recently",
            size: "Unknown",
          });
        }
      }

      // Set state to complete to show results
      setState("complete");

      // Clean up URL params
      router.replace("/agent", { scroll: false });
    }
  }, [searchParams, businessDocuments, router]);

  const filteredDocuments = businessDocuments.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // When in complete state, only show the selected document
  const documentsToShow = state === "complete" && (selectedDocument || selectedFile)
    ? selectedDocument
      ? [selectedDocument]
      : selectedFile
      ? // Create a temporary document object for the selected file
        [{
          id: `file-${selectedFile.name}`,
          name: selectedFile.name,
          type: selectedFile.type || "File",
          uploadedAt: "Just now",
          size: `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB`,
        }]
      : []
    : filteredDocuments;

  const handleActionSelect = (action: AIAction) => {
    setSelectedAction(action);
    setState("document-selection");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        // Upload file to external service and Convex
        await uploadBusinessFile(file, "Supporting");
        // Refetch documents to show the newly uploaded file
        refetchDocuments();
        // Set the file for processing
        setSelectedFile(file);
        setSelectedDocument(null);
        // Only transition to workspace if we're in document-selection state
        if (state === "document-selection") {
          setState("workspace");
        }
      } catch (error) {
        // Error is already handled in the hook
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
    setMarkdownContent(undefined);
  };

  const handleNewAnalysis = () => {
    setSelectedFile(null);
    setSelectedDocument(null);
    setProcessingStep(0);
    setMarkdownContent(undefined);
    setState("workspace");
  };

  const handleBackToDocumentSelection = () => {
    setSelectedFile(null);
    setSelectedDocument(null);
    setState("document-selection");
  };

  const handleCancelProcessing = () => {
    clearAllTimeouts();
    setState("workspace");
    setProcessingStep(0);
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

  const hasSelectedDocument = !!(selectedFile || selectedDocument);
  const documentName = selectedFile?.name || selectedDocument?.name || "";

  return (
    <div className="bg-background flex flex-col">
      <main className="flex-1">
        {/* Initial State - Action Selection */}
        {state === "initial" && (
          <ActionSelection actions={aiActions} onActionSelect={handleActionSelect} />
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
                <DocumentSelector
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onFileUpload={handleFileUpload}
                  documents={filteredDocuments}
                  selectedDocument={selectedDocument}
                  selectedFile={selectedFile}
                  onDocumentSelect={handleDocumentSelect}
                  uploadInputId="file-upload-selection"
                  isLoading={isLoadingDocuments}
                  error={documentsError}
                  isUploading={isUploadingFile}
                />
              </div>
            </div>
          </div>
        )}

        {/* Workspace State - Split Panel */}
        {(state === "workspace" || state === "processing" || state === "complete") && selectedAction && (
          <WorkspaceLayout
            state={state}
            action={selectedAction}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onFileUpload={handleFileUpload}
            documents={filteredDocuments}
            selectedDocument={selectedDocument}
            selectedFile={selectedFile}
            onDocumentSelect={handleDocumentSelect}
            onBack={handleBackToDocumentSelection}
            onCancelProcessing={handleCancelProcessing}
            leftPanelContent={
              <DocumentSelector
                searchQuery={state === "complete" ? "" : searchQuery}
                onSearchChange={setSearchQuery}
                onFileUpload={handleFileUpload}
                documents={documentsToShow}
                selectedDocument={selectedDocument}
                selectedFile={selectedFile}
                onDocumentSelect={handleDocumentSelect}
                uploadInputId="file-upload-workspace"
                compact
                showSelectedFile
                showOnlySelected={state === "complete"}
                isLoading={isLoadingDocuments}
                error={documentsError}
                isUploading={isUploadingFile}
              />
            }
            rightPanelContent={
              <>
                {/* Workspace - Configuration */}
                {state === "workspace" && (
                  <div className="max-w-xl">
                    {selectedAction.id === "find-insights" && (
                      <FindInsightsConfig
                        focusAreas={focusAreas}
                        selectedFocusAreas={selectedFocusAreas}
                        onToggleFocusArea={toggleFocusArea}
                        onStartAnalysis={handleStartAnalysis}
                        hasSelectedDocument={hasSelectedDocument}
                      />
                    )}

                    {selectedAction.id === "analyze-document" && (
                      <AnalyzeDocumentConfig
                        analysisTypes={analysisTypes}
                        selectedAnalysisType={selectedAnalysisType}
                        onAnalysisTypeChange={setSelectedAnalysisType}
                        customQuestions={customQuestions}
                        onCustomQuestionsChange={setCustomQuestions}
                        onStartAnalysis={handleStartAnalysis}
                        hasSelectedDocument={hasSelectedDocument}
                      />
                    )}
                  </div>
                )}

                {/* Processing State */}
                {state === "processing" && (
                  <ProcessingView
                    action={selectedAction}
                    processingSteps={getProcessingSteps()}
                    processingStep={processingStep}
                    documentName={documentName}
                    analysisType={getAnalysisTypeInfo()}
                  />
                )}

                {/* Complete State */}
                {state === "complete" && (
                  <CompleteView
                    action={selectedAction}
                    analysisType={getAnalysisTypeInfo()}
                    onNewAnalysis={handleNewAnalysis}
                    markdownContent={markdownContent}
                    documentName={documentName}
                  />
                )}
              </>
            }
          />
        )}
      </main>
    </div>
  );
}
