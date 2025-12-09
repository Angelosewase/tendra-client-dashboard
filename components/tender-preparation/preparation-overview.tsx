import React from "react";
import { AlertCircle, CheckCircle2, FileText, Layers3 } from "lucide-react";

const availabilityColors = {
  primary: "bg-emerald-500",
  muted: "bg-muted",
};

export interface RequirementItem {
  id: string;
  status: "Available" | "Pending";
}

export interface DocumentItem {
  id: string;
  status: string;
}

interface PreparationOverviewProps {
  requirements: RequirementItem[];
  documents: DocumentItem[];
  daysToDeadline?: number;
}

const readinessStates = [
  {
    threshold: 90,
    text: "Ready for Submission",
    badgeClasses: "text-green-600 bg-green-50 border-green-200",
  },
  {
    threshold: 60,
    text: "Nearly Ready",
    badgeClasses: "text-yellow-600 bg-yellow-50 border-yellow-200",
  },
  {
    threshold: 0,
    text: "In Preparation",
    badgeClasses: "text-blue-600 bg-blue-50 border-blue-200",
  },
];

function calculateProgress(
  items: { status: string }[],
  completedMatch: string | string[]
) {
  if (!items.length) {
    return 0;
  }

  const completedStatuses = Array.isArray(completedMatch)
    ? completedMatch
    : [completedMatch];

  const completed = items.filter((item) =>
    completedStatuses.includes(item.status)
  ).length;

  return Math.round((completed / items.length) * 100);
}

export function PreparationOverview({
  requirements,
  documents,
  daysToDeadline = 0,
}: PreparationOverviewProps) {
  const requirementsProgress = calculateProgress(requirements, "Available");
  const documentsProgress = calculateProgress(documents, ["Completed", "In Review"]);
  const overallProgress = Math.round((requirementsProgress + documentsProgress) / 2);

  const readiness = readinessStates.find((state) => overallProgress >= state.threshold) ??
    readinessStates[readinessStates.length - 1];

  const availableRequirements = requirements.filter((item) => item.status === "Available").length;
  const readyDocuments = documents.filter((doc) => ["Completed", "In Review"].includes(doc.status)).length;

  return (
    <div className="space-y-8">
      <header className="px-6 pt-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Tender Preparation Overview</p>
        <h2 className="text-2xl font-semibold mt-1">Current Readiness Snapshot</h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
          Stay aligned on what is ready, what still needs attention, and how close the tender package is to being submission-ready.
        </p>
      </header>

      <div className="px-6 pb-6 space-y-8">
        <section className="rounded-3xl border border-border/60 bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-6 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Overall Readiness</p>
              <div className="flex items-end gap-3">
                <span className="text-5xl font-bold tracking-tight">{overallProgress}%</span>
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${readiness.badgeClasses}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {readiness.text}
                </span>
              </div>
              <p className="text-sm text-muted-foreground max-w-xl">
                {availableRequirements} of {requirements.length} requirements confirmed • {readyDocuments} of {documents.length} documents ready for upload • {daysToDeadline} days remaining
              </p>
            </div>

            <div className="flex flex-col gap-2 text-right text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Key Focus</span>
              <span>{requirements.length - availableRequirements} requirements awaiting completion</span>
              <span>{documents.length - readyDocuments} supporting documents outstanding</span>
            </div>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Layers3 className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Requirements Availability</h3>
                  <p className="text-xs text-muted-foreground">Each segment represents one requirement</p>
                </div>
              </div>
              <StatusSegments
                total={requirements.length}
                readyCount={availableRequirements}
                ariaLabel="Requirement availability"
              />
              <StatusSummary
                readyLabel="Available"
                readyCount={availableRequirements}
                pendingLabel="Awaiting"
                pendingCount={requirements.length - availableRequirements}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Documents Prepared</h3>
                  <p className="text-xs text-muted-foreground">Tracking completed and in-review documents</p>
                </div>
              </div>
              <DocumentStatuses documents={documents} />
              <StatusSummary
                readyLabel="Ready / In Review"
                readyCount={readyDocuments}
                pendingLabel="Outstanding"
                pendingCount={documents.length - readyDocuments}
              />
            </div>
          </div>
        </section>

        <section className={`rounded-2xl border border-dashed px-6 py-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between ${readiness.badgeClasses}`}>
          <div className="flex items-center gap-3 text-foreground">
            <AlertCircle className="h-6 w-6" />
            <div>
              <p className="text-xs uppercase tracking-wide">Readiness Message</p>
              <h3 className="text-sm font-semibold">{readiness.text}</h3>
            </div>
          </div>
          <p className="text-sm text-muted-foreground md:text-right">
            {daysToDeadline} days left until the submission deadline — keep momentum on outstanding requirements and documents.
          </p>
        </section>
      </div>
    </div>
  );
}

interface StatusSegmentsProps {
  total: number;
  readyCount: number;
  ariaLabel: string;
}

function StatusSegments({ total, readyCount, ariaLabel }: StatusSegmentsProps) {
  return (
    <div className="flex items-center gap-1" aria-label={ariaLabel}>
      {Array.from({ length: total }).map((_, index) => (
        <span
          key={index}
          className={`h-3 flex-1 rounded-full transition-all ${
            index < readyCount ? availabilityColors.primary : `${availabilityColors.muted} opacity-60`
          }`}
        />
      ))}
    </div>
  );
}

interface StatusSummaryProps {
  readyLabel: string;
  readyCount: number;
  pendingLabel: string;
  pendingCount: number;
}

function StatusSummary({ readyLabel, readyCount, pendingLabel, pendingCount }: StatusSummaryProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        {readyLabel}: <strong className="text-foreground">{readyCount}</strong>
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-muted" />
        {pendingLabel}: <strong className="text-foreground">{pendingCount}</strong>
      </span>
    </div>
  );
}

interface DocumentStatusesProps {
  documents: DocumentItem[];
}

function DocumentStatuses({ documents }: DocumentStatusesProps) {
  const statusPalette: Record<string, string> = {
    Completed: "bg-emerald-500",
    "In Review": "bg-blue-500",
    Draft: "bg-purple-400",
    "Not Started": "bg-muted",
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {documents.map((doc) => (
          <span
            key={doc.id}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium text-background ${
              statusPalette[doc.status] ?? "bg-muted text-foreground"
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-wide">{doc.id}</span>
            {doc.status}
          </span>
        ))}
      </div>
    </div>
  );
}

