import React from "react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Upload, Folder } from "lucide-react";
import { cn } from "@/lib/utils";
import { DocumentList } from "./DocumentList";
import { Document } from "./types";

interface DocumentSelectorProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  documents: Document[];
  selectedDocument: Document | null;
  selectedFile: File | null;
  onDocumentSelect: (document: Document) => void;
  uploadInputId: string;
  compact?: boolean;
  showSelectedFile?: boolean;
  isLoading?: boolean;
  error?: Error | null;
  isUploading?: boolean;
  showOnlySelected?: boolean;
}

export function DocumentSelector({
  searchQuery,
  onSearchChange,
  onFileUpload,
  documents,
  selectedDocument,
  selectedFile,
  onDocumentSelect,
  uploadInputId,
  compact = false,
  showSelectedFile = false,
  isLoading = false,
  error = null,
  isUploading = false,
  showOnlySelected = false,
}: DocumentSelectorProps) {
  return (
    <>
      {/* Search - Hide when showing only selected document */}
      {!showOnlySelected && (
        <div className={compact ? "p-4 border-b border-border/60" : "mb-4"}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-10"
            />
          </div>
        </div>
      )}

      {/* Upload Area - Hide when showing only selected document */}
      {!showOnlySelected && (
        <div className={compact ? "p-4 border-b border-border/60" : "mb-4"}>
          <label
            htmlFor={uploadInputId}
            className={cn(
              "flex items-center gap-3 rounded-lg border border-dashed border-border hover:border-foreground/30 hover:bg-muted/30 transition-colors cursor-pointer",
              compact ? "p-3" : "p-4"
            )}
          >
            <div className={cn("rounded-lg bg-muted flex items-center justify-center", compact ? "w-10 h-10" : "w-12 h-12")}>
              <Upload className={cn("text-muted-foreground", compact ? "h-5 w-5" : "h-6 w-6")} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">Upload new file</p>
              <p className="text-xs text-muted-foreground">PDF, DOC, DOCX up to 10MB</p>
            </div>
          </label>
          <input
            id={uploadInputId}
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx"
            onChange={onFileUpload}
            disabled={isUploading}
          />
          {isUploading && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Uploading file...
            </p>
          )}
        </div>
      )}

      {/* Document List */}
      {isLoading ? (
        <div className="py-12 text-center">
          <Folder className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Loading documents...</p>
        </div>
      ) : error ? (
        <div className="py-12 text-center">
          <Folder className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Failed to load documents</p>
        </div>
      ) : compact ? (
        <ScrollArea className="flex-1">
          <DocumentList
            documents={documents}
            selectedDocument={selectedDocument}
            selectedFile={selectedFile}
            onDocumentSelect={onDocumentSelect}
            compact
            showSelectedFile={showSelectedFile}
          />
        </ScrollArea>
      ) : (
        <ScrollArea className="flex-1">
          <DocumentList
            documents={documents}
            selectedDocument={selectedDocument}
            selectedFile={selectedFile}
            onDocumentSelect={onDocumentSelect}
          />
        </ScrollArea>
      )}
    </>
  );
}

