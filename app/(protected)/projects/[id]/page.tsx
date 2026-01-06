"use client";

import TenderLifecycleTabs from "@/components/tender/tender-lifecycle-tabs";
import { TenderDetails } from "@/components/tender/types";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Loader2 } from "lucide-react";

// Helper function to map Convex tender to TenderDetails
const mapTenderToDetails = (tender: any): TenderDetails | null => {
  if (!tender) return null;

  // Calculate current phase based on dates
  const now = Date.now();
  let phase = "Draft";
  let progress = 0;

  if (tender.publishedDate && now >= tender.publishedDate) {
    phase = "Published";
    progress = 10;
  }
  if (tender.clarificationDeadline && now >= tender.clarificationDeadline) {
    phase = "Clarifications Closed";
    progress = 20;
  }
  if (tender.submissionDeadline) {
    if (now >= tender.submissionDeadline) {
      phase = "Submission Closed";
      progress = 40;
    } else {
      phase = "Open for Submission";
      progress = 30;
    }
  }
  if (tender.openingDate && now >= tender.openingDate) {
    phase = "Opening";
    progress = 50;
  }
  if (tender.evaluationDate && now >= tender.evaluationDate) {
    phase = "Evaluation";
    progress = 70;
  }
  if (tender.awardDate && now >= tender.awardDate) {
    phase = "Awarded";
    progress = 100;
  }

  // Format dates from timestamps to ISO strings
  const formatTimestamp = (ts?: number) => ts ? new Date(ts).toISOString() : undefined;

  return {
    id: tender.displayCode || tender._id,
    title: tender.tenderTitle || "Untitled Tender",
    referenceCode: tender.referenceCode || tender.displayCode || "",
    client: tender.procuringEntity || "Unknown Entity",
    category: tender.category || "General",
    value: tender.estimatedValue || 0,
    currency: tender.currency || "USD",
    status: (tender.status || "Draft") as TenderDetails["status"],
    submissionDeadline: formatTimestamp(tender.submissionDeadline) || new Date().toISOString(),
    publishedDate: formatTimestamp(tender.publishedDate),
    clarificationDeadline: formatTimestamp(tender.clarificationDeadline),
    openingDate: formatTimestamp(tender.openingDate),
    evaluationDate: formatTimestamp(tender.evaluationDate),
    awardDate: formatTimestamp(tender.awardDate),
    tenderType: tender.tenderType,
    country: tender.country,
    region: tender.region,
    description: tender.description,
    progress,
    phase,
    notes: tender.internalNotes || tender.nextStep,
    outcome: tender.outcome,
    outcomeDate: formatTimestamp(tender.outcomeDate),
    lossReason: tender.lossReason,
    outcomeComments: tender.outcomeComments,
    outcomeInsights: tender.outcomeInsights,
  };
};

export default function ProjectPage() {
  const params = useParams();
  const displayCode = params.id as string;

  // Try to get tender by displayCode first, then by ID
  const tenderByCode = useQuery(
    api.tenders.getTenderByDisplayCode,
    displayCode ? { displayCode } : "skip"
  );

  const tenderData = tenderByCode;
  const tender = tenderData ? mapTenderToDetails(tenderData) : null;

  if (tenderData === undefined) {
    return (
      <div className="p-4 md:p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!tender) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-2">Tender not found</h2>
          <p className="text-muted-foreground">
            The tender with code {displayCode} could not be found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{tender.title}</h1>
        <p className="text-sm text-muted-foreground">
          Reference: {tender.referenceCode}
        </p>
      </div>

      <TenderLifecycleTabs tender={tender} tenderId={tenderData?._id} />
    </div>
  );
}
