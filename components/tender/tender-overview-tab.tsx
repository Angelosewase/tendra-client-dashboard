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

  // Filter out null/undefined dates and sort by date
  const timelineEvents = [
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
  ].filter((event) => event.value); // Only show events with dates

  // Sort by date
  const timeline = timelineEvents.sort((a, b) => {
    if (!a.value) return 1;
    if (!b.value) return -1;
    return new Date(a.value).getTime() - new Date(b.value).getTime();
  });

  return (
    <div className="space-y-4 p-4 max-w-6xl mx-auto">
      <div className="space-y-4">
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
          <div className="space-y-4">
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
                  Internal Notes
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
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Details
          </h2>
          <div className="space-y-6">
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
        <Separator />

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
      {/* Finances Section - Bottom */}
      <div className="space-y-4">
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
        </div>
      </div>
      <Separator />
      <div className="space-y-4 flex flex-col items-center">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground w-full">
          Timeline
        </h2>
        <div className="relative pl-20 w-[60%]  overflow-y-auto">
          <div className="absolute left-[88px] top-0 bottom-0 w-0.5 bg-primary/20" />

          <div className="space-y-4">
            {timeline.map(({ label, value, icon: Icon, isUrgent }, index) => {
              const date = value ? new Date(value) : null;
              const now = Date.now();
              const isPast = date ? date.getTime() < now : false;

              let isCurrent = false;
              if (isPast) {
                const nextEvent = timeline[index + 1];
                if (
                  !nextEvent ||
                  !nextEvent.value ||
                  new Date(nextEvent.value).getTime() > now
                ) {
                  isCurrent = true;
                }
              } else {
                const prevEvent = timeline[index - 1];
                if (
                  !prevEvent ||
                  !prevEvent.value ||
                  new Date(prevEvent.value).getTime() < now
                ) {
                  isCurrent = true;
                }
              }

              const getTimeRange = () => {
                if (!date) return null;
                const year = date.getFullYear();
                if (index === 0) {
                  return `${year}`;
                }
                const prevEvent = timeline[index - 1];
                if (prevEvent?.value) {
                  const prevYear = new Date(prevEvent.value).getFullYear();
                  if (prevYear === year) {
                    return `${year}`;
                  }
                  return `${prevYear}-${year}`;
                }
                return `${year}`;
              };

              const timeRange = getTimeRange();

              return (
                <div key={label} className="relative flex items-start gap-2">
                  <div className="relative z-10 flex-shrink-0">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all -ml-3 bg-primary text-white",
                       
                      )}
                    >
                      {Icon && (
                        <Icon
                          className={cn(
                            "h-6 w-6",
                      
                          )}
                        />
                      )}
                    </div>
                   
                  </div>

                  {/* Event card on right */}
                  <div className="flex-1  min-w-0">
                    <div
                      className={cn(
                        " rounded-lg  px-4 flex justify-between items-center  transition-all",
                        isCurrent
                          ? "bg-primary/5 border-primary/20"
                          : isPast
                          ? "bg-muted/30 border-border"
                          : "bg-background border-border"
                      )}
                    >
                      <div>
                        <h3
                          className={cn(
                            "font-semibold text-base mb-2",
                            isCurrent && "text-primary",
                            isPast && "text-foreground",
                            !isPast && !isCurrent && "text-muted-foreground"
                          )}
                        >
                          {label}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                          {formatDate(value) || "Not set"}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {isUrgent && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Urgent
                          </Badge>
                        )}
                        {isCurrent && (
                          <Badge variant="default" className="text-xs">
                            Current Phase
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
