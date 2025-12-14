"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Upload, X } from "lucide-react";
import { useAuthContext } from "@/contexts/auth-context";
import filesService from "@/services/files.service";
import { useAction, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "react-toastify";

interface FileUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenderId: Id<"tenders">;
  onUploadComplete?: () => void;
}

const documentTypes = [
  "Proposal",
  "Financials",
  "Compliance",
  "Supporting",
  "Receipt",
  "Legal",
  "Drawings",
  "Correspondence",
];

export function FileUploadDialog({
  open,
  onOpenChange,
  tenderId,
  onUploadComplete,
}: FileUploadDialogProps) {
  const { user, token } = useAuthContext();
  const createFile = useAction(api.files.createFile);
  
  // Get business ID
  const business = useQuery(
    api.tenders.getBusinessByUserId,
    user?.id ? { userId: user.id } : "skip"
  );
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [tags, setTags] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !documentType || !user?.id || !token || !business?._id) {
      toast.error("Please select a file and document type");
      return;
    }

    setIsUploading(true);
    try {
      // Get file extension
      const fileExtension = selectedFile.name.split(".").pop()?.toLowerCase() || "";
      
      // Upload file to external service
      const uploadedFile = await filesService.uploadFile({
        file: selectedFile,
        tenderId: tenderId,
        businessId: business._id,
        description: description || undefined,
        tags: tags ? tags.split(",").map((t) => t.trim()) : undefined,
      });

      // Create file record in Convex
      await createFile({
        tenderId,
        userId: user.id,
        token,
        name: uploadedFile.originalName,
        originalName: uploadedFile.originalName,
        type: documentType,
        format: fileExtension,
        sizeInBytes: uploadedFile.size,
        externalFileId: uploadedFile._id,
        description: description || undefined,
        tags: tags ? tags.split(",").map((t) => t.trim()) : undefined,
        uploadedBy: `${user.firstName} ${user.lastName}`,
      });

      toast.success("File uploaded successfully");
      
      // Reset form
      setSelectedFile(null);
      setDocumentType("");
      setDescription("");
      setTags("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      
      onUploadComplete?.();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error?.response?.data?.message || "Failed to upload file");
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (!isUploading) {
      setSelectedFile(null);
      setDocumentType("");
      setDescription("");
      setTags("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Upload Document</DialogTitle>
          <DialogDescription>
            Upload a new document for this tender. Select a file and provide details.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="file">File</Label>
            <div className="flex items-center gap-2">
              <Input
                id="file"
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                disabled={isUploading}
                className="flex-1"
              />
              {selectedFile && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            {selectedFile && (
              <p className="text-sm text-muted-foreground">
                {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Document Type *</Label>
            <Select
              value={documentType}
              onValueChange={setDocumentType}
              disabled={isUploading}
            >
              <SelectTrigger id="type">
                <SelectValue placeholder="Select document type" />
              </SelectTrigger>
              <SelectContent>
                {documentTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description..."
              disabled={isUploading}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Comma-separated tags (e.g., proposal, important)"
              disabled={isUploading}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isUploading}
          >
            Cancel
          </Button>
          <Button onClick={handleUpload} disabled={isUploading || !selectedFile || !documentType}>
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

