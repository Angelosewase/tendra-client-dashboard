import React from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, File, Upload, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { DocumentSelector } from "./DocumentSelector";
import { AIAction, Document, AssistantState } from "./types";

interface WorkspaceLayoutProps {
  state: AssistantState;
  action: AIAction;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  documents: Document[];
  selectedDocument: Document | null;
  selectedFile: File | null;
  onDocumentSelect: (document: Document) => void;
  onBack: () => void;
  onCancelProcessing: () => void;
  leftPanelContent: React.ReactNode;
  rightPanelContent: React.ReactNode;
}

export function WorkspaceLayout({
  state,
  action,
  searchQuery,
  onSearchChange,
  onFileUpload,
  documents,
  selectedDocument,
  selectedFile,
  onDocumentSelect,
  onBack,
  onCancelProcessing,
  leftPanelContent,
  rightPanelContent,
}: WorkspaceLayoutProps) {
  const isProcessing = state === "processing";
  const isComplete = state === "complete";

  // Single column layout for results view
  if (isComplete) {
    return (
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border/60 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="h-9 w-9 rounded-lg"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h3 className="font-medium">{action.name}</h3>
            <p className="text-xs text-muted-foreground">Analysis Results</p>
          </div>
        </div>

        {/* Document Section */}
        <div className="border-b border-border/60 bg-card/30">
          {leftPanelContent}
        </div>

        {/* Results Section */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-6">{rightPanelContent}</div>
          </ScrollArea>
        </div>
      </div>
    );
  }

  // Split panel layout for workspace and processing states
  return (
    <div className="h-full flex">
      {/* Left Panel - Document Selection */}
      <div className="flex-shrink-0 border-r border-border/60 flex flex-col bg-card/30">
        {/* Back button and title */}
        <div className="p-4 border-b border-border/60 flex items-center gap-3">
          {isProcessing ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={onCancelProcessing}
              className="h-9 w-9 rounded-lg"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="h-9 w-9 rounded-lg"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <div>
            <h3 className="font-medium">{action.name}</h3>
            <p className="text-xs text-muted-foreground">
              {isProcessing ? "Analyzing..." : "Selected document"}
            </p>
          </div>
        </div>

        {/* During processing, show only selected document */}
        {isProcessing ? (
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
          leftPanelContent
        )}
      </div>

      {/* Right Panel - Configuration & Results */}
      <div className="flex-1 flex items-center flex-col animate-in slide-in-from-right duration-300">
        <ScrollArea className="flex-1">
          <div className="p-6">{rightPanelContent}</div>
        </ScrollArea>
      </div>
    </div>
  );
}

