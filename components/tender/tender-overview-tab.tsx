"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TenderTabProps } from "./types";

export default function TenderOverviewTab({ tender }: TenderTabProps) {
  const formatDate = (value?: string) =>
    value ? new Date(value).toLocaleDateString() : "—";

  const formatCurrencyValue = (amount: number, currency: string) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(amount);
    } catch (error) {
      return `${amount.toLocaleString()} ${currency}`;
    }
  };

  const timeline = [
    { label: "Published", value: tender.publishedDate },
    { label: "Clarifications Close", value: tender.clarificationDeadline },
    { label: "Submission Deadline", value: tender.submissionDeadline },
    { label: "Opening", value: tender.openingDate },
    { label: "Evaluation", value: tender.evaluationDate },
    { label: "Award", value: tender.awardDate },
  ];

  return (
    <div className="space-y-6 p-4">
      <Card className="shadow-none border-none bg-transparent">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl">Key Information</CardTitle>
          <CardDescription>Snapshot of the tender basics</CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Reference
              </p>
              <p className="font-medium font-mono text-sm">
                {tender.referenceCode}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Procuring Entity
              </p>
              <p className="font-medium text-sm">{tender.client}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Value
              </p>
              <p className="font-semibold text-sm">
                {formatCurrencyValue(tender.value, tender.currency)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Category
              </p>
              <p className="text-sm font-medium">{tender.category}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Status
              </p>
              <Badge variant="outline" className="w-fit text-xs">
                {tender.status}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Tender Type
              </p>
              <p className="text-sm font-medium">
                {tender.tenderType ?? "—"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Location
              </p>
              <p className="text-sm font-medium">
                {[tender.region, tender.country].filter(Boolean).join(", ") || "—"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Deadline
              </p>
              <p className="text-sm font-medium">
                {formatDate(tender.submissionDeadline)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-none border-none bg-transparent">
        <CardHeader className="pb-4">
          <CardTitle>Current Phase</CardTitle>
          <CardDescription>
            Track where the team is in the preparation lifecycle
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge>{tender.phase ?? "Not set"}</Badge>
            <span className="text-sm text-muted-foreground">
              Progress {tender.progress ?? 0}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${Math.min(Math.max(tender.progress ?? 0, 0), 100)}%` }}
            />
          </div>
          {tender.notes && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {tender.notes}
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-none border-none bg-transparent">
        <CardHeader className="pb-4">
          <CardTitle>Timeline</CardTitle>
          <CardDescription>
            Key dates from publication to award
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {timeline.map(({ label, value }) => (
              <div key={label} className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  {label}
                </p>
                <p className="text-sm font-medium">{formatDate(value)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {(tender.description || tender.notes) && (
        <Card className="shadow-none border-none bg-transparent">
          <CardHeader className="pb-4">
            <CardTitle>Summary</CardTitle>
            <CardDescription>Quick reference for the team</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            {tender.description && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold">Description</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {tender.description}
                </p>
              </div>
            )}
            {tender.notes && tender.description && <Separator />}
            {tender.notes && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold">Next Actions</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {tender.notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

