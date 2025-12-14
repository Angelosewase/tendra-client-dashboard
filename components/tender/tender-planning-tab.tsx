"use client";

import React, { useMemo, useState, useCallback, useEffect } from "react";
import { ClipboardList, Files, LayoutDashboard, Loader2 } from "lucide-react";
import { VerticalTabsLayout } from "../tender-preparation/vertical-tabs";
import { PreparationOverview } from "../tender-preparation/preparation-overview";
import { RequirementsAnalysis, Requirement } from "../tender-preparation/requirements-analysis";
import { DocumentsPreparation, PreparationDocument } from "../tender-preparation/documents-preparation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
import { Id } from "@/convex/_generated/dataModel";
import { TenderTabProps } from "./types";
import filesService from "@/services/files.service";

type TabKey = "overview" | "requirements" | "documents";

interface TenderPlanningTabProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

export default function TenderPlanningTab({ tender, tenderId }: TenderPlanningTabProps) {
  const { user } = useAuthContext();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  // Fetch requirements from Convex
  const requirementsData = useQuery(
    api.planning.getRequirementsByTender,
    tenderId ? { tenderId } : "skip"
  );

  // Fetch documents from Convex
  const documentsData = useQuery(
    api.planning.getDocumentsByTender,
    tenderId ? { tenderId } : "skip"
  );

  // Fetch tender data to check if initialization is needed
  const tenderData = useQuery(
    api.tenders.getTender,
    tenderId ? { id: tenderId } : "skip"
  );

  // Mutations
  const createRequirement = useMutation(api.planning.createRequirement);
  const updateRequirement = useMutation(api.planning.updateRequirement);
  const deleteRequirement = useMutation(api.planning.deleteRequirement);
  const initializePlanning = useMutation(api.planning.initializePlanning);
  const updateDocument = useMutation(api.planning.updateDocument);
  const deleteDocument = useMutation(api.planning.deleteDocument);

  // Auto-initialize planning data if tender has requirements/documents but planning data doesn't exist
  useEffect(() => {
    if (
      tenderId &&
      user?.id &&
      requirementsData &&
      requirementsData.length === 0 &&
      tenderData &&
      tenderData !== null &&
      ((tenderData.eligibilityCriteria?.length ?? 0) > 0 ||
        (tenderData.technicalRequirements?.length ?? 0) > 0 ||
        (tenderData.requiredDocuments?.length ?? 0) > 0)
    ) {
      const userId = user.id;
      if (userId) {
        initializePlanning({ tenderId, userId }).catch((error) => {
          console.error("Failed to initialize planning data:", error);
        });
      }
    }
  }, [tenderId, user?.id, requirementsData, tenderData, initializePlanning]);

  // Transform Convex data to component format
  const requirements: Requirement[] = useMemo(() => {
    if (!requirementsData) return [];
    return requirementsData.map((req) => ({
      id: req._id,
      title: req.title,
      summary: req.summary,
      type: req.type,
      priority: req.priority,
      status: req.status,
    }));
  }, [requirementsData]);

  // Transform documents data to component format
  const documents: PreparationDocument[] = useMemo(() => {
    if (!documentsData) return [];
    return documentsData.map((doc) => ({
      id: doc._id,
      name: doc.name,
      type: doc.type,
      linkedRequirements: doc.linkedRequirements.map((id) => id),
      status: doc.status,
      uploadDate: doc.uploadDate ? new Date(doc.uploadDate).toISOString().split("T")[0] : null,
      fileId: doc.fileId,
      originalFileName: doc.originalFileName,
      fileSize: doc.fileSize,
      mimeType: doc.mimeType,
    }));
  }, [documentsData]);

  // Get businessId from tender
  const businessId = tenderData?.businessId;

  // Calculate days to deadline
  const daysToDeadline = useMemo(() => {
    if (!tender.submissionDeadline) return 0;
    const deadline = new Date(tender.submissionDeadline);
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }, [tender.submissionDeadline]);

  // Handle requirement status update
  const handleRequirementStatusChange = useCallback(
    async (requirementId: string, status: Requirement["status"]) => {
      if (!tenderId || !user?.id) {
        toast.error("Unable to update requirement");
        return;
      }

      try {
        await updateRequirement({
          id: requirementId as Id<"tenderRequirements">,
          userId: user.id,
          status,
        });
        toast.success("Requirement updated successfully");
      } catch (error: any) {
        toast.error(error?.message || "Failed to update requirement");
      }
    },
    [tenderId, user?.id, updateRequirement]
  );

  // Handle requirement add
  const handleRequirementAdd = useCallback(
    async (requirement: Omit<Requirement, "id">) => {
      if (!tenderId || !user?.id) {
        toast.error("Unable to add requirement");
        return;
      }

      try {
        await createRequirement({
          tenderId,
          userId: user.id,
          title: requirement.title,
          summary: requirement.summary,
          type: requirement.type,
          priority: requirement.priority,
          status: requirement.status,
        });
        toast.success("Requirement added successfully");
      } catch (error: any) {
        toast.error(error?.message || "Failed to add requirement");
      }
    },
    [tenderId, user?.id, createRequirement]
  );

  // Handle requirement edit
  const handleRequirementEdit = useCallback(
    async (requirementId: string, requirement: Omit<Requirement, "id">) => {
      if (!user?.id) {
        toast.error("Unable to update requirement");
        return;
      }

      try {
        await updateRequirement({
          id: requirementId as Id<"tenderRequirements">,
          userId: user.id,
          title: requirement.title,
          summary: requirement.summary,
          type: requirement.type,
          priority: requirement.priority,
          status: requirement.status,
        });
        toast.success("Requirement updated successfully");
      } catch (error: any) {
        toast.error(error?.message || "Failed to update requirement");
      }
    },
    [user?.id, updateRequirement]
  );

  // Handle requirement delete
  const handleRequirementDelete = useCallback(
    async (requirementId: string) => {
      if (!user?.id) {
        toast.error("Unable to delete requirement");
        return;
      }

      try {
        await deleteRequirement({
          id: requirementId as Id<"tenderRequirements">,
          userId: user.id,
        });
        toast.success("Requirement deleted successfully");
      } catch (error: any) {
        toast.error(error?.message || "Failed to delete requirement");
      }
    },
    [user?.id, deleteRequirement]
  );


  // Handle file upload
  const handleDocumentUpload = useCallback(
    async (documentId: string, file: File) => {
      if (!tenderId || !businessId || !user?.id) {
        toast.error("Unable to upload file");
        return;
      }

      const document = documentsData?.find((doc) => doc._id === documentId);
      const isReplace = !!document?.fileId;

      try {
        // If replacing, delete old file first
        if (isReplace && document?.fileId) {
          try {
            await filesService.deleteFile(document.fileId);
          } catch (error) {
            console.error("Failed to delete old file:", error);
            // Continue with upload even if old file deletion fails
          }
        }

        // Upload file to external storage
        const uploadedFile = await filesService.uploadFile({
          file,
          tenderId: tenderId as string,
          businessId: businessId as string,
          description: `Planning document: ${file.name}`,
          tags: ["planning", "document"],
        });

        // Update Convex document with file metadata
        await updateDocument({
          id: documentId as Id<"tenderDocuments">,
          userId: user.id,
          fileId: uploadedFile._id,
          originalFileName: uploadedFile.originalName,
          fileSize: uploadedFile.size,
          mimeType: uploadedFile.mimeType,
          uploadDate: new Date(uploadedFile.createdAt).getTime(),
        });

        toast.success(isReplace ? "File replaced successfully" : "File uploaded successfully");
      } catch (error: any) {
        toast.error(error?.message || "Failed to upload file");
        throw error;
      }
    },
    [tenderId, businessId, user?.id, updateDocument, documentsData]
  );

  // Handle document delete
  const handleDocumentDelete = useCallback(
    async (documentId: string) => {
      if (!user?.id) {
        toast.error("Unable to delete document");
        return;
      }

      const document = documentsData?.find((doc) => doc._id === documentId);
      
      try {
        // Delete file from external storage if it exists
        if (document?.fileId) {
          try {
            await filesService.deleteFile(document.fileId);
          } catch (error) {
            console.error("Failed to delete file from storage:", error);
            // Continue with deleting the document record even if file deletion fails
          }
        }

        // Delete document record from Convex
        await deleteDocument({
          id: documentId as Id<"tenderDocuments">,
          userId: user.id,
        });

        toast.success("Document deleted successfully");
      } catch (error: any) {
        toast.error(error?.message || "Failed to delete document");
        throw error;
      }
    },
    [user?.id, deleteDocument, documentsData]
  );

  // Handle document view
  const handleDocumentView = useCallback(
    async (documentId: string, fileId: string) => {
      try {
        // Get presigned URL for viewing
        const { url } = await filesService.getPresignedUrl({
          fileId,
          operation: "GET",
          expiresIn: 3600, // 1 hour
        });

        // Open file in new tab
        window.open(url, "_blank");
      } catch (error: any) {
        toast.error(error?.message || "Failed to open file");
      }
    },
    []
  );

  // Handle file deletion only (keep document record)
  const handleDocumentDeleteFile = useCallback(
    async (documentId: string) => {
      if (!user?.id) {
        toast.error("Unable to delete file");
        return;
      }

      const document = documentsData?.find((doc) => doc._id === documentId);
      
      if (!document?.fileId) {
        toast.error("No file to delete");
        return;
      }

      try {
        // Delete file from external storage
        await filesService.deleteFile(document.fileId);

        // Update Convex document to clear file metadata
        // Pass null to clear these optional fields
        await updateDocument({
          id: documentId as Id<"tenderDocuments">,
          userId: user.id,
          fileId: null as any,
          originalFileName: null as any,
          fileSize: null as any,
          mimeType: null as any,
          uploadDate: null as any,
        });

        toast.success("File deleted successfully. Document record kept.");
      } catch (error: any) {
        toast.error(error?.message || "Failed to delete file");
        throw error;
      }
    },
    [user?.id, documentsData, updateDocument]
  );

  const tabs = useMemo(
    () => [
      {
        id: "overview" as const,
        label: "Overview",
        description: "Progress & readiness snapshot",
        icon: LayoutDashboard,
      },
      {
        id: "requirements" as const,
        label: "Requirements",
        description: "Track tender requirements",
        icon: ClipboardList,
      },
      {
        id: "documents" as const,
        label: "Documents",
        description: "Manage supporting documents",
        icon: Files,
      },
    ],
    []
  );

  // Show loading state while fetching requirements
  if (tenderId && requirementsData === undefined) {
    return (
      <div className="min-h-screen p-4 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const renderActiveContent = () => {
    switch (activeTab) {
      case "requirements":
        return (
          <RequirementsAnalysis
            requirements={requirements}
            onUpdateStatus={handleRequirementStatusChange}
            onAdd={handleRequirementAdd}
            onEdit={handleRequirementEdit}
            onDelete={handleRequirementDelete}
          />
        );
      case "documents":
        return (
          <DocumentsPreparation
            documents={documents}
            onUploadFile={handleDocumentUpload}
            onDelete={handleDocumentDelete}
            onDeleteFile={handleDocumentDeleteFile}
            onViewFile={handleDocumentView}
            tenderId={tenderId}
            businessId={businessId}
          />
        );
      case "overview":
      default:
        return (
          <PreparationOverview
            requirements={requirements.map((req) => ({
              id: req.id,
              status: req.status,
            }))}
            documents={documents.map((doc) => ({
              id: doc.id,
              status: doc.status,
              name: doc.name,
            }))}
            daysToDeadline={daysToDeadline}
          />
        );
    }
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        <VerticalTabsLayout
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={(tabId) => setActiveTab(tabId as TabKey)}
          contentClassName=" overflow-hidden"
        >
          {renderActiveContent()}
        </VerticalTabsLayout>
      </div>
    </div>
  );
}