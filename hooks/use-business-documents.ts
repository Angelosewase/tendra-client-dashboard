"use client";

import { useQuery, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { Document } from "@/components/agent/types";
import { useMemo, useState } from "react";
import filesService from "@/services/files.service";
import { toast } from "react-toastify";
import { Id } from "@/convex/_generated/dataModel";

interface UseBusinessDocumentsResult {
  documents: Document[];
  isLoading: boolean;
  error: Error | null;
  uploadFile: (file: File, documentType?: string) => Promise<void>;
  isUploading: boolean;
  refetch: () => void;
}

/**
 * Hook to fetch all business documents across all tenders using Convex
 */
export function useBusinessDocuments(): UseBusinessDocumentsResult {
  const { user, token } = useAuthContext();
  const [isUploading, setIsUploading] = useState(false);
  const createFile = useAction(api.files.createFile);

  // Get business ID from Convex
  const business = useQuery(
    api.tenders.getBusinessByUserId,
    user?.id ? { userId: user.id } : "skip"
  );

  // Get first tender for the business (needed for file uploads)
  const tenders = useQuery(
    api.tenders.listTendersByBusiness,
    business?._id ? { businessId: business._id } : "skip"
  );

  // Get files from Convex
  const filesData = useQuery(
    api.files.listFilesByBusiness,
    business?._id
      ? {
          businessId: business._id,
          trashView: "active" as const,
          paginationOpts: {
            numItems: 100,
            cursor: null,
          },
        }
      : "skip"
  );

  // Transform Convex files to Document format
  const documents = useMemo(() => {
    if (!filesData?.page) return [];

    return filesData.page.map((file: any) => {
      // Format file size
      const sizeInMB = file.sizeInBytes / (1024 * 1024);
      const sizeString =
        sizeInMB >= 1
          ? `${sizeInMB.toFixed(1)} MB`
          : `${(file.sizeInBytes / 1024).toFixed(0)} KB`;

      // Format uploaded date
      const uploadedDate = new Date(file.uploadedAt);
      const now = new Date();
      const diffInMs = now.getTime() - uploadedDate.getTime();
      const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
      
      let uploadedAt: string;
      if (diffInDays === 0) {
        uploadedAt = "Today";
      } else if (diffInDays === 1) {
        uploadedAt = "1 day ago";
      } else if (diffInDays < 7) {
        uploadedAt = `${diffInDays} days ago`;
      } else if (diffInDays < 30) {
        const weeks = Math.floor(diffInDays / 7);
        uploadedAt = `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
      } else {
        const months = Math.floor(diffInDays / 30);
        uploadedAt = `${months} ${months === 1 ? "month" : "months"} ago`;
      }

      // Get file type from format or name
      const getFileType = (): string => {
        const formatUpper = file.format.toUpperCase();
        if (formatUpper === "PDF") return "PDF";
        if (formatUpper === "DOCX" || formatUpper === "DOC") return formatUpper;
        // Try to get from name
        const ext = file.originalName.split(".").pop()?.toUpperCase();
        return ext || file.format.toUpperCase();
      };

      return {
        id: file._id,
        name: file.originalName || file.name,
        type: getFileType(),
        uploadedAt,
        size: sizeString,
        externalFileId: file.externalFileId,
      };
    });
  }, [filesData]);

  const isLoading = business === undefined || filesData === undefined;
  const error = null; // Convex handles errors internally

  // Upload file function
  const uploadFile = async (file: File, documentType: string = "Supporting") => {
    if (!user?.id || !token || !business?._id) {
      toast.error("Unable to upload file. Please ensure you're logged in.");
      return;
    }

    // Get first tender for the business (files require a tenderId)
    const firstTender = tenders?.[0];
    if (!firstTender) {
      toast.error("Please create a tender first before uploading files.");
      return;
    }

    setIsUploading(true);
    try {
      // Get file extension
      const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";

      // Upload file to external service
      const uploadedFile = await filesService.uploadFile({
        file,
        tenderId: firstTender._id as string,
        businessId: business._id as string,
        description: `Agent upload: ${file.name}`,
        tags: ["agent", "upload"],
      });

      // Create file record in Convex
      await createFile({
        tenderId: firstTender._id,
        userId: user.id,
        token,
        name: uploadedFile.originalName,
        originalName: uploadedFile.originalName,
        type: documentType,
        format: fileExtension,
        sizeInBytes: uploadedFile.size,
        externalFileId: uploadedFile._id,
        description: `Agent upload: ${file.name}`,
        tags: ["agent", "upload"],
        uploadedBy: `${user.firstName} ${user.lastName}`,
      });

      toast.success("File uploaded successfully");
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error?.response?.data?.message || "Failed to upload file");
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  // Refetch function (Convex queries auto-refetch, but we can trigger a re-render)
  const refetch = () => {
    // Convex queries automatically refetch when dependencies change
    // This is just a placeholder for API consistency
  };

  return {
    documents,
    isLoading,
    error,
    uploadFile,
    isUploading,
    refetch,
  };
}

