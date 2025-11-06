import TenderLifecycleTabs from "@/components/tender/tender-lifecycle-tabs";
import { TenderDetails } from "@/components/tender/types";

interface ProjectPageProps {
  params: {
    id: string;
  };
}

export default function ProjectPage({ params }: ProjectPageProps) {
  const tender: TenderDetails = {
    id: params.id,
    title: "Sample Tender Title",
    referenceCode: "TND-REF-001",
    client: "Sample Procuring Entity",
    category: "General Services",
    value: 125000,
    currency: "USD",
    status: "Draft",
    submissionDeadline: new Date().toISOString(),
    publishedDate: new Date().toISOString(),
    progress: 45,
    phase: "Planning",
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
