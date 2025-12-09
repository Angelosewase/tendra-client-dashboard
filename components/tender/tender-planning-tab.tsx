import React, { useMemo, useState } from "react";
import { ClipboardList, Files, LayoutDashboard } from "lucide-react";
import { VerticalTabsLayout } from "../tender-preparation/vertical-tabs";
import { PreparationOverview } from "../tender-preparation/preparation-overview";
import { RequirementsAnalysis, Requirement } from "../tender-preparation/requirements-analysis";
import { DocumentsPreparation, PreparationDocument } from "../tender-preparation/documents-preparation";

type TabKey = "overview" | "requirements" | "documents";

const INITIAL_REQUIREMENTS: Requirement[] = [
  {
    id: "REQ-001",
    title: "Company Profile & Compliance",
    summary:
      "Provide detailed company profile including registration documents, certificate of incorporation, and valid tax clearance.",
    type: "Legal",
    priority: "Critical",
    status: "Pending",
  },
  {
    id: "REQ-002",
    title: "Technical Delivery Approach",
    summary:
      "Submit a technical proposal outlining project methodology, implementation timeline, and resource allocation plan.",
    type: "Technical",
    priority: "Critical",
    status: "Pending",
  },
  {
    id: "REQ-003",
    title: "Financial Proposal Breakdown",
    summary: "Provide financial proposal with itemized budget, pricing assumptions, and payment schedule.",
    type: "Financial",
    priority: "Critical",
    status: "Pending",
  },
  {
    id: "REQ-004",
    title: "Key Personnel Credentials",
    summary:
      "Include CVs of key personnel along with experience certificates and confirmed availability for the project.",
    type: "Administrative",
    priority: "High",
    status: "Available",
  },
  {
    id: "REQ-005",
    title: "Past Performance Evidence",
    summary: "Provide proof of similar projects completed in the last 3 years including references and outcomes.",
    type: "Technical",
    priority: "High",
    status: "Pending",
  },
];

const INITIAL_DOCUMENTS: PreparationDocument[] = [
  {
    id: "DOC-001",
    name: "Technical Proposal",
    type: "Technical Proposal",
    linkedRequirements: ["REQ-002"],
    status: "Draft",
    uploadDate: null,
  },
  {
    id: "DOC-002",
    name: "Financial Proposal",
    type: "Financial Proposal",
    linkedRequirements: ["REQ-003"],
    status: "Not Started",
    uploadDate: null,
  },
  {
    id: "DOC-003",
    name: "Company Registration Certificate",
    type: "Supporting Documents",
    linkedRequirements: ["REQ-001"],
    status: "Completed",
    uploadDate: "2024-10-15",
  },
  {
    id: "DOC-004",
    name: "Tax Clearance Certificate",
    type: "Supporting Documents",
    linkedRequirements: ["REQ-001"],
    status: "Not Started",
    uploadDate: null,
  },
  {
    id: "DOC-005",
    name: "Key Personnel CVs",
    type: "Supporting Documents",
    linkedRequirements: ["REQ-004"],
    status: "Completed",
    uploadDate: "2024-10-20",
  },
];

export default function TenderPlanningTab() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [requirements, setRequirements] = useState(INITIAL_REQUIREMENTS);
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);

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

  const handleRequirementStatusChange = (
    requirementId: string,
    status: Requirement["status"]
  ) => {
    setRequirements((prev) =>
      prev.map((requirement) =>
        requirement.id === requirementId
          ? { ...requirement, status }
          : requirement
      )
    );
  };

  const handleDocumentStatusChange = (
    documentId: string,
    status: PreparationDocument["status"]
  ) => {
    setDocuments((prev) =>
      prev.map((document) =>
        document.id === documentId ? { ...document, status } : document
      )
    );
  };

  const renderActiveContent = () => {
    switch (activeTab) {
      case "requirements":
        return (
          <RequirementsAnalysis
            requirements={requirements}
            onUpdateStatus={handleRequirementStatusChange}
          />
        );
      case "documents":
        return (
          <DocumentsPreparation
            documents={documents}
            onUpdateStatus={handleDocumentStatusChange}
          />
        );
      case "overview":
      default:
        return (
          <PreparationOverview
            requirements={requirements}
            documents={documents}
            daysToDeadline={12}
          />
        );
    }
  };

  return (
    <div className="min-h-screen p-6">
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