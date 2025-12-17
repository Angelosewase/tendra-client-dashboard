"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { Document } from "@/components/agent/types";
import { useMemo } from "react";

interface UseBusinessDocumentsResult {
  documents: Document[];
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook to fetch all business documents across all tenders using Convex
 */
export function useBusinessDocuments(): UseBusinessDocumentsResult {
  const { user } = useAuthContext();

  // Get business ID from Convex
  const business = useQuery(
    api.tenders.getBusinessByUserId,
    user?.id ? { userId: user.id } : "skip"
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

    return filesData.page.map((file) => {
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
      };
    });
  }, [filesData]);

  const isLoading = business === undefined || filesData === undefined;
  const error = null; // Convex handles errors internally

  return {
    documents,
    isLoading,
    error,
  };
}

