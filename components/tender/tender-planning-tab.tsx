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

type TabKey = "overview" | "requirements" | "documents";

interface TenderPlanningTabProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

// Placeholder documents - will be implemented later
const PLACEHOLDER_DOCUMENTS: PreparationDocument[] = [];

export default function TenderPlanningTab({ tender, tenderId }: TenderPlanningTabProps) {
  const { user } = useAuthContext();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  // Fetch requirements from Convex
  const requirementsData = useQuery(
    api.planning.getRequirementsByTender,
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

  // Placeholder for document status change (will be implemented later)
  const handleDocumentStatusChange = useCallback(
    (documentId: string, status: PreparationDocument["status"]) => {
      // TODO: Implement document status update when document management is added
      toast.info("Document management will be available soon");
    },
    []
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
          <div className="space-y-6">
            <header className="border-b px-6 py-4">
              <h2 className="text-xl font-semibold">Supporting Documents</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Document management will be available soon. This feature is currently under development.
              </p>
            </header>
            <div className="px-6 pb-6">
              <div className="border border-dashed border-border rounded-lg p-12 text-center">
                <Files className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Document management functionality will be added in a future update.
                </p>
              </div>
            </div>
          </div>
        );
      case "overview":
      default:
        return (
          <PreparationOverview
            requirements={requirements.map((req) => ({
              id: req.id,
              status: req.status,
            }))}
            documents={PLACEHOLDER_DOCUMENTS.map((doc) => ({
              id: doc.id,
              status: doc.status,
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