"use client";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TenderTabProps } from "./types";
import {
  Calendar,
  DollarSign,
  MapPin,
  Clock,
  AlertCircle,
  FileText,
  Building2,
  Tag,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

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

  const getDeadlineUrgency = (deadline?: string) => {
    if (!deadline) return null;
    const daysUntil = Math.ceil(
      (new Date(deadline).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24)
    );
    if (daysUntil < 0) return "overdue";
    if (daysUntil <= 7) return "urgent";
    if (daysUntil <= 30) return "upcoming";
    return "normal";
  };

  const deadlineUrgency = getDeadlineUrgency(tender.submissionDeadline);

  const timeline = [
    { label: "Published", value: tender.publishedDate, icon: FileText },
    {
      label: "Clarifications Close",
      value: tender.clarificationDeadline,
      icon: Clock,
    },
    {
      label: "Submission Deadline",
      value: tender.submissionDeadline,
      icon: AlertCircle,
      isUrgent: getDeadlineUrgency(tender.submissionDeadline) === "urgent",
    },
    { label: "Opening", value: tender.openingDate, icon: Calendar },
    { label: "Evaluation", value: tender.evaluationDate, icon: CheckCircle2 },
    { label: "Award", value: tender.awardDate, icon: ArrowRight },
  ];

  return (
    <div className="space-y-12 p-6">
      {/* Top Section: Title, Summary, Details - Vertically Aligned */}
      <div className="space-y-10">
        {/* Title Section */}
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight mb-2">
              {tender.referenceCode}
            </h1>
            <p className="text-base text-muted-foreground">{tender.client}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{tender.category}</Badge>
            {tender.tenderType && (
              <Badge variant="outline">{tender.tenderType}</Badge>
            )}
            <Badge variant="outline">{tender.status}</Badge>
            {deadlineUrgency === "urgent" && (
              <Badge variant="destructive" className="gap-1">
                <AlertCircle className="h-3 w-3" />
                Urgent Deadline
              </Badge>
            )}
            {deadlineUrgency === "overdue" && (
              <Badge variant="destructive" className="gap-1">
                <AlertCircle className="h-3 w-3" />
                Overdue
              </Badge>
            )}
          </div>
        </div>

        <Separator />

        {/* Summary Section */}
        {(tender.description || tender.notes) && (
          <div className="space-y-6">
            {tender.description && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Description
                </h2>
                <p className="text-sm leading-relaxed text-foreground">
                  {tender.description}
                </p>
              </div>
            )}
            {tender.notes && (
              <div className="space-y-3">
                {tender.description && <Separator />}
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Next Actions
                </h2>
                <p className="text-sm leading-relaxed text-foreground">
                  {tender.notes}
                </p>
              </div>
            )}
          </div>
        )}

        <Separator />

        {/* Details Section */}
        <div className="space-y-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Details
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wide">
                <FileText className="h-3.5 w-3.5" />
                <span>Reference</span>
              </div>
              <p className="font-medium font-mono text-sm">
                {tender.referenceCode}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wide">
                <Building2 className="h-3.5 w-3.5" />
                <span>Procuring Entity</span>
              </div>
              <p className="font-medium text-sm">{tender.client}</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wide">
                <MapPin className="h-3.5 w-3.5" />
                <span>Location</span>
              </div>
              <p className="text-sm font-medium">
                {[tender.region, tender.country].filter(Boolean).join(", ") ||
                  "—"}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wide">
                <Tag className="h-3.5 w-3.5" />
                <span>Status</span>
              </div>
              <Badge variant="outline" className="w-fit">
                {tender.status}
              </Badge>
            </div>
          </div>
        </div>

        {/* Current Phase */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Current Phase
          </h2>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Badge>{tender.phase ?? "Not set"}</Badge>
              <span className="text-sm text-muted-foreground">
                Progress {tender.progress ?? 0}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{
                  width: `${Math.min(Math.max(tender.progress ?? 0, 0), 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <Separator />

      {/* Timeline Section - Better Layout */}
      <div className="space-y-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Timeline
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {timeline.map(({ label, value, icon: Icon, isUrgent }) => (
            <div
              key={label}
              className={cn(
                "space-y-2 p-4 rounded-md transition-colors",
                isUrgent
                  ? "bg-destructive/5 border-l-2 border-destructive"
                  : "bg-muted/30"
              )}
            >
              <div
                className={cn(
                  "flex items-center gap-2",
                  isUrgent && "text-destructive"
                )}
              >
                {Icon && (
                  <Icon
                    className={cn(
                      "h-4 w-4 flex-shrink-0",
                      isUrgent ? "text-destructive" : "text-muted-foreground"
                    )}
                  />
                )}
                <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                  {label}
                </p>
              </div>
              <p
                className={cn(
                  "text-sm font-medium",
                  isUrgent && "text-destructive font-semibold"
                )}
              >
                {formatDate(value)}
              </p>
              {isUrgent && (
                <Badge variant="destructive" className="text-xs mt-1">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  Urgent
                </Badge>
              )}
            </div>
          ))}
        </div>
      </div>

      <Separator />

      {/* Finances Section - Bottom */}
      <div className="space-y-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Financial Overview
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wide">
              <DollarSign className="h-4 w-4" />
              <span>Contract Value</span>
            </div>
            <p className="text-2xl font-bold tracking-tight">
              {formatCurrencyValue(tender.value, tender.currency)}
            </p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wide">
              <Clock
                className={cn(
                  "h-4 w-4",
                  deadlineUrgency === "urgent" && "text-destructive",
                  deadlineUrgency === "overdue" && "text-destructive"
                )}
              />
              <span>Submission Deadline</span>
            </div>
            <p
              className={cn(
                "text-xl font-semibold",
                deadlineUrgency === "urgent" && "text-destructive",
                deadlineUrgency === "overdue" && "text-destructive"
              )}
            >
              {formatDate(tender.submissionDeadline)}
            </p>
            {deadlineUrgency && (
              <Badge
                variant={deadlineUrgency === "overdue" ? "destructive" : "destructive"}
                className="text-xs"
              >
                <AlertCircle className="h-3 w-3 mr-1" />
                {deadlineUrgency === "overdue" ? "Overdue" : "Urgent"}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

