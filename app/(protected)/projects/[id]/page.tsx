"use client";

import TenderLifecycleTabs from "@/components/tender/tender-lifecycle-tabs";
import { TenderDetails } from "@/components/tender/types";
import { useParams } from "next/navigation";

export default function ProjectPage() {
  const params = useParams();
  const tender: TenderDetails = {
    id: params.id as string,
    title: "Sample Tender Title",
    referenceCode: "TND-REF-001",
    client: "Sample Procuring Entity",
    category: "General Services",
    value: 125000,
    currency: "USD",
    status: "Draft",
    submissionDeadline: new Date().toISOString(),
    publishedDate: new Date().toISOString(),
    clarificationDeadline: new Date().toISOString(),
    openingDate: new Date().toISOString(),
    evaluationDate: new Date().toISOString(),
    awardDate: new Date().toISOString(),
    tenderType: "Open Bidding",
    country: "Rwanda",
    region: "Kigali / Gasabo",
    description:
      "Procurement of services to deliver and support enterprise software for revenue management.",
    progress: 45,
    phase: "Planning",
    notes:
      "Engage finance team for budget validation before moving to submission stage.",
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{tender.title}</h1>
        <p className="text-sm text-muted-foreground">
          Reference: {tender.referenceCode}
        </p>
      </div>

      <TenderLifecycleTabs tender={tender} />
    </div>
  );
}
