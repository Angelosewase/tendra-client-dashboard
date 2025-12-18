import React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { File, Clock, CheckCircle2, Folder, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Document } from "./types";

interface DocumentListProps {
  documents: Document[];
  selectedDocument: Document | null;
  selectedFile: File | null;
  onDocumentSelect: (document: Document) => void;
  showSelectedFile?: boolean;
  compact?: boolean;
}

export function DocumentList({
  documents,
  selectedDocument,
  selectedFile,
  onDocumentSelect,
  showSelectedFile = false,
  compact = false,
}: DocumentListProps) {
  if (documents.length === 0) {
    return (
      <div className="py-12 text-center">
        <Folder className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No documents found</p>
      </div>
    );
  }

  return (
    <div className={compact ? "p-3 space-y-2" : "space-y-2"}>
      {showSelectedFile && selectedFile && (
        <div className="p-3 rounded-lg border border-primary/30 bg-primary/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
              <File className="h-5 w-5 text-primary" />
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

      {documents.map((doc) => {
        const isSelected = selectedDocument?.id === doc.id;
        return (
          <button
            key={doc.id}
            onClick={() => onDocumentSelect(doc)}
            className={cn(
              "w-full flex items-center gap-3 rounded-lg transition-colors text-left",
              compact
                ? isSelected
                  ? "bg-primary/10 border border-primary/30 p-3"
                  : "hover:bg-muted/50 p-3"
                : "p-4 border border-border/60 hover:border-foreground/20 hover:bg-muted/30"
            )}
          >
            <div
              className={cn(
                "rounded-lg flex items-center justify-center flex-shrink-0",
                compact
                  ? "w-10 h-10"
                  : "w-12 h-12",
                isSelected ? "bg-primary/20" : "bg-muted/70"
              )}
            >
              <File
                className={cn(
                  compact ? "h-5 w-5" : "h-6 w-6",
                  isSelected ? "text-primary" : "text-muted-foreground"
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className={cn("font-medium truncate", compact ? "text-sm" : "text-sm")}>
                {doc.name}
              </p>
              <div className={cn("flex items-center gap-2 text-xs text-muted-foreground", compact ? "mt-0.5" : "mt-1")}>
                <span>{doc.type}</span>
                <span>•</span>
                <span>{doc.size}</span>
                <span>•</span>
                <Clock className="h-3 w-3" />
                <span>{doc.uploadedAt}</span>
              </div>
            </div>
            {compact && isSelected && (
              <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
            )}
            {!compact && <ArrowRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />}
          </button>
        );
      })}
    </div>
  );
}

