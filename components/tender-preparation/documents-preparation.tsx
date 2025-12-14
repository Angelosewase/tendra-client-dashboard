import React, { useRef, useState } from "react";
import { Trash2, FileText, Upload, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export interface PreparationDocument {
  id: string;
  name: string;
  type: string;
  linkedRequirements: string[];
  status: string;
  uploadDate: string | null;
  fileId?: string;
  originalFileName?: string;
  fileSize?: number;
  mimeType?: string;
}

interface DocumentsPreparationProps {
  documents: PreparationDocument[];
  onUploadFile?: (documentId: string, file: File) => Promise<void>;
  onDelete?: (documentId: string) => Promise<void>;
  onDeleteFile?: (documentId: string) => Promise<void>;
  onViewFile?: (documentId: string, fileId: string) => void;
  tenderId?: string;
  businessId?: string;
}

export function DocumentsPreparation({
  documents,
  onUploadFile,
  onDelete,
  onDeleteFile,
  onViewFile,
  tenderId,
  businessId,
}: DocumentsPreparationProps) {
  const [activeDocument, setActiveDocument] = useState<PreparationDocument | null>(null);
  const [fileSelections, setFileSelections] = useState<Record<string, string>>({});
  const [uploadingDocuments, setUploadingDocuments] = useState<Set<string>>(new Set());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteFileDialogOpen, setDeleteFileDialogOpen] = useState(false);
  const [replaceDialogOpen, setReplaceDialogOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<PreparationDocument | null>(null);
  const [documentToDeleteFile, setDocumentToDeleteFile] = useState<PreparationDocument | null>(null);
  const [documentToReplace, setDocumentToReplace] = useState<PreparationDocument | null>(null);
  const uploadInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const assignUploadRef = (docId: string) => (element: HTMLInputElement | null) => {
    uploadInputs.current[docId] = element;
  };

  const triggerUploadPicker = (docId: string) => {
    uploadInputs.current[docId]?.click();
  };

  const handleFileSelected = async (docId: string, file?: File | null, isReplace: boolean = false) => {
    if (!file) {
      setFileSelections((previous) => ({
        ...previous,
        [docId]: "",
      }));
      return;
    }

    // If replacing, show confirmation dialog
    if (isReplace) {
      const document = documents.find((doc) => doc.id === docId);
      if (document) {
        setDocumentToReplace(document);
        setReplaceDialogOpen(true);
        // Store the file for after confirmation
        setFileSelections((previous) => ({
          ...previous,
          [docId]: file.name,
        }));
      }
      return;
    }

    // Direct upload (no existing file)
    if (onUploadFile) {
      setUploadingDocuments((prev) => new Set(prev).add(docId));
      try {
        await onUploadFile(docId, file);
        setFileSelections((previous) => ({
          ...previous,
          [docId]: "",
        }));
      } catch (error) {
        console.error("File upload failed:", error);
      } finally {
        setUploadingDocuments((prev) => {
          const next = new Set(prev);
          next.delete(docId);
          return next;
        });
      }
    }
  };

  const handleReplaceConfirm = async () => {
    if (!documentToReplace || !onUploadFile) {
      setReplaceDialogOpen(false);
      setDocumentToReplace(null);
      return;
    }

    const fileSelection = fileSelections[documentToReplace.id];
    if (!fileSelection) {
      setReplaceDialogOpen(false);
      setDocumentToReplace(null);
      return;
    }

    // Get the file from the input
    const input = uploadInputs.current[documentToReplace.id];
    const file = input?.files?.[0];
    
    if (!file) {
      setReplaceDialogOpen(false);
      setDocumentToReplace(null);
      return;
    }

    setReplaceDialogOpen(false);
    setUploadingDocuments((prev) => new Set(prev).add(documentToReplace.id));
    
    try {
      await onUploadFile(documentToReplace.id, file);
      setFileSelections((previous) => ({
        ...previous,
        [documentToReplace.id]: "",
      }));
    } catch (error) {
      console.error("File replace failed:", error);
    } finally {
      setUploadingDocuments((prev) => {
        const next = new Set(prev);
        next.delete(documentToReplace.id);
        return next;
      });
      setDocumentToReplace(null);
    }
  };

  const handleReplaceCancel = () => {
    setReplaceDialogOpen(false);
    if (documentToReplace) {
      setFileSelections((previous) => ({
        ...previous,
        [documentToReplace.id]: "",
      }));
    }
    setDocumentToReplace(null);
    // Reset file input
    if (documentToReplace) {
      const input = uploadInputs.current[documentToReplace.id];
      if (input) {
        input.value = "";
      }
    }
  };

  const handleViewFile = (document: PreparationDocument) => {
    if (document.fileId && onViewFile) {
      onViewFile(document.id, document.fileId);
    } else {
      setActiveDocument(document);
    }
  };

  const handleDeleteClick = (document: PreparationDocument) => {
    setDocumentToDelete(document);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!documentToDelete || !onDelete) {
      setDeleteDialogOpen(false);
      setDocumentToDelete(null);
      return;
    }

    try {
      await onDelete(documentToDelete.id);
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setDeleteDialogOpen(false);
      setDocumentToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDocumentToDelete(null);
  };

  const handleDeleteFileClick = (document: PreparationDocument) => {
    setDocumentToDeleteFile(document);
    setDeleteFileDialogOpen(true);
  };

  const handleDeleteFileConfirm = async () => {
    if (!documentToDeleteFile || !onDeleteFile) {
      setDeleteFileDialogOpen(false);
      setDocumentToDeleteFile(null);
      return;
    }

    try {
      await onDeleteFile(documentToDeleteFile.id);
    } catch (error) {
      console.error("Delete file failed:", error);
    } finally {
      setDeleteFileDialogOpen(false);
      setDocumentToDeleteFile(null);
    }
  };

  const handleDeleteFileCancel = () => {
    setDeleteFileDialogOpen(false);
    setDocumentToDeleteFile(null);
  };

  const closeDialog = () => setActiveDocument(null);

  const handleReplaceClick = (document: PreparationDocument) => {
    setDocumentToReplace(document);
    triggerUploadPicker(document.id);
  };

  return (
    <div className="space-y-6">
      <header className="border-b px-6 py-5">
        <div>
          <h2 className="text-xl font-semibold">Supporting Documents</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Upload, track, and preview documents.
          </p>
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
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {document.uploadDate ? (
                        <span>Uploaded: {new Date(document.uploadDate).toLocaleDateString()}</span>
                      ) : (
                        <span>No upload yet</span>
                      )}
                      {document.fileSize && (
                        <span>Size: {(document.fileSize / 1024).toFixed(2)} KB</span>
                      )}
                      {document.originalFileName && document.originalFileName !== document.name && (
                        <span>File: {document.originalFileName}</span>
                      )}
                    </div>
                  </div>
                </div>

                {(onDeleteFile || onDelete) && (
                  <div className="flex items-center gap-2">
                    {onDeleteFile && document.fileId && (
                      <IconButton
                        label="Delete File"
                        variant="danger"
                        onClick={() => handleDeleteFileClick(document)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    )}
                    {onDelete && (
                      <IconButton
                        label="Delete Document"
                        variant="danger"
                        onClick={() => handleDeleteClick(document)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {document.fileId && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex items-center gap-1"
                      onClick={() => handleViewFile(document)}
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex items-center gap-1"
                      onClick={() => handleReplaceClick(document)}
                      disabled={uploadingDocuments.has(document.id)}
                    >
                      <Upload className="w-4 h-4" />
                      {uploadingDocuments.has(document.id) ? "Uploading..." : "Replace"}
                    </Button>
                    {onDeleteFile && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-1 text-destructive hover:text-destructive"
                        onClick={() => handleDeleteFileClick(document)}
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete File
                      </Button>
                    )}
                    <input
                      ref={assignUploadRef(document.id)}
                      type="file"
                      className="hidden"
                      onChange={(event) =>
                        handleFileSelected(
                          document.id,
                          event.target.files?.[0] ?? null,
                          true // isReplace
                        )
                      }
                    />
                  </>
                )}

                {!document.fileId && (
                  <>
                    <Button
                      size="sm"
                      className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => triggerUploadPicker(document.id)}
                      disabled={uploadingDocuments.has(document.id)}
                    >
                      <Upload className="w-4 h-4" />
                      {uploadingDocuments.has(document.id) ? "Uploading..." : "Upload Document"}
                    </Button>
                    <input
                      ref={assignUploadRef(document.id)}
                      type="file"
                      className="hidden"
                      onChange={(event) =>
                        handleFileSelected(document.id, event.target.files?.[0] ?? null, false)
                      }
                    />
                  </>
                )}
              </div>

              {fileSelection && !document.fileId && (
                <p className="text-xs text-muted-foreground mt-2">
                  Selected file: {fileSelection}
                </p>
              )}
            </article>
          );
        })}
      </div>

      {/* Delete Document Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the entire document "{documentToDelete?.name}"? This action cannot be undone.
              {documentToDelete?.fileId && (
                <span className="block mt-2 text-destructive">
                  Both the document record and the file will be permanently deleted.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDeleteCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Document
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete File Only Confirmation Dialog */}
      <AlertDialog open={deleteFileDialogOpen} onOpenChange={setDeleteFileDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the file for "{documentToDeleteFile?.name}"?
              <span className="block mt-2">
                The document record will remain, but the uploaded file will be permanently deleted. You can upload a new file later.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDeleteFileCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteFileConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete File
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Replace Confirmation Dialog */}
      <AlertDialog open={replaceDialogOpen} onOpenChange={setReplaceDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace Document</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to replace "{documentToReplace?.name}" with a new file?
              {documentToReplace?.fileId && (
                <span className="block mt-2 text-destructive">
                  The current file will be permanently deleted from storage.
                </span>
              )}
              {documentToReplace && fileSelections[documentToReplace.id] && (
                <span className="block mt-2">
                  New file: <strong>{fileSelections[documentToReplace.id]}</strong>
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleReplaceCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleReplaceConfirm}>Replace</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Document Preview Dialog */}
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
  onClick?: () => void;
}

function IconButton({ children, label, variant = "default", onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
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

