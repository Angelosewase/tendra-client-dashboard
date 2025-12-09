import React, { useMemo, useRef, useState } from "react";
import { Edit, Trash2, FileText, Upload, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface PreparationDocument {
  id: string;
  name: string;
  type: string;
  linkedRequirements: string[];
  status: string;
  uploadDate: string | null;
}

interface DocumentsPreparationProps {
  documents: PreparationDocument[];
  onUpdateStatus: (documentId: string, status: PreparationDocument["status"]) => void;
}

export function DocumentsPreparation({
  documents,
  onUpdateStatus,
}: DocumentsPreparationProps) {
  const [activeDocument, setActiveDocument] = useState<PreparationDocument | null>(null);
  const [fileSelections, setFileSelections] = useState<Record<string, string>>({});
  const uploadInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const summaries = useMemo(
    () => ({
      completed: documents.filter((doc) => doc.status === "Completed").length,
      inReview: documents.filter((doc) => doc.status === "In Review").length,
      awaiting: documents.filter((doc) => doc.status === "Not Started").length,
    }),
    [documents]
  );

  const assignUploadRef = (docId: string) => (element: HTMLInputElement | null) => {
    uploadInputs.current[docId] = element;
  };

  const triggerUploadPicker = (docId: string) => {
    uploadInputs.current[docId]?.click();
  };

  const handleFileSelected = (docId: string, file?: File | null) => {
    setFileSelections((previous) => ({
      ...previous,
      [docId]: file?.name ?? "",
    }));
  };

  const closeDialog = () => setActiveDocument(null);

  return (
    <div className="space-y-6">
      <header className="border-b px-6 py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Document Workspace</p>
            <h2 className="text-xl font-semibold">Supporting Documents</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Manage uploads, track review status, and preview submissions before final delivery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline" className="border-emerald-200 text-emerald-600">
              {summaries.completed} Completed
            </Badge>
            <Badge variant="outline" className="border-blue-200 text-blue-600">
              {summaries.inReview} In Review
            </Badge>
            <Badge variant="outline" className="border-border text-muted-foreground">
              {summaries.awaiting} Awaiting
            </Badge>
          </div>
        </div>
      </header>

      <div className="px-6 pb-6 space-y-3">
        {documents.map((document) => {
          const fileSelection = fileSelections[document.id];

          return (
            <article
              key={document.id}
              className="border border-border rounded-xl p-5 hover:border-emerald-500/50 transition-colors"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex flex-1 items-start gap-4">
                  <span className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <FileText className="w-4 h-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="font-medium text-foreground">{document.name}</h3>
                      <Badge variant="secondary" className="bg-muted text-muted-foreground">
                        {document.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      Linked to: {document.linkedRequirements.join(", ")}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {document.uploadDate ? <span>Uploaded: {document.uploadDate}</span> : <span>No upload yet</span>}
                      <span className="inline-flex items-center gap-1">
                        Status:
                        <Badge variant="outline" className="border-border text-foreground">
                          {document.status}
                        </Badge>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <IconButton label="Edit">
                    <Edit className="w-4 h-4" />
                  </IconButton>
                  <IconButton label="Delete" variant="danger">
                    <Trash2 className="w-4 h-4" />
                  </IconButton>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex items-center gap-1"
                  onClick={() => setActiveDocument(document)}
                >
                  <Eye className="w-4 h-4" />
                  View
                </Button>

                <Button
                  size="sm"
                  className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => triggerUploadPicker(document.id)}
                >
                  <Upload className="w-4 h-4" />
                  Upload Document
                </Button>
                <input
                  ref={assignUploadRef(document.id)}
                  type="file"
                  className="hidden"
                  onChange={(event) =>
                    handleFileSelected(document.id, event.target.files?.[0] ?? null)
                  }
                />

                <Button size="sm" variant="outline">
                  Link Requirements
                </Button>
                <Button size="sm" variant="ghost">
                  Add Note
                </Button>

                <select
                  value={document.status}
                  onChange={(event) => onUpdateStatus(document.id, event.target.value)}
                  className="ml-auto px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="Draft">Draft</option>
                  <option value="In Review">In Review</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <p className="text-xs text-muted-foreground mt-2">
                {fileSelection ? `Selected file: ${fileSelection}` : "No file selected yet"}
              </p>
            </article>
          );
        })}
      </div>

      <Dialog open={Boolean(activeDocument)} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="max-w-[90vw] w-[90vw] h-[90vh] p-0">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle>{activeDocument?.name ?? "Document Preview"}</DialogTitle>
            <DialogDescription>
              A full preview experience will be available soon. Use this space to inspect the document before submission.
            </DialogDescription>
          </DialogHeader>
          <div className="flex h-[calc(90vh-88px)] items-center justify-center bg-muted/40">
            <p className="text-sm text-muted-foreground">Document preview placeholder</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface IconButtonProps {
  children: React.ReactNode;
  label: string;
  variant?: "default" | "danger";
}

function IconButton({ children, label, variant = "default" }: IconButtonProps) {
  return (
    <button
      type="button"
      className={
        variant === "danger"
          ? "p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
          : "p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded transition-colors"
      }
      aria-label={label}
    >
      {children}
    </button>
  );
}

