"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Calendar,
  DollarSign,
  FileText,
  Clock,
  Building2,
  Tag,
  ChevronDown,
  ChevronUp,
  Eye,
  Edit,
  CheckCircle,
  Trash2,
  MoreVertical,
  Upload,
  AlertCircle,
  ArrowRight,
  Play,
  Paperclip,
  CheckCheck,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";

export interface Tender {
  id: string;
  title: string;
  referenceCode: string;
  procuringEntity: string;
  sector: string;
  publishedDate: string;
  submissionDeadline: string;
  daysLeft: number;
  estimatedValue: number;
  currency: string;
  status: string;
  progress?: number;
  nextStep?: string;
  documentsCount: number;
  requiredDocuments: string[];
  notes?: string;
}

interface TenderCardProps {
  tender: Tender;
  isSelected: boolean;
  onSelect: (id: string, selected: boolean) => void;
  statusColors: Record<string, string>;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  onUploadDocument?: (id: string) => void;
  onStartNextStep?: (id: string) => void;
}

export function TenderCard({
  tender,
  isSelected,
  onSelect,
  statusColors,
  onView,
  onEdit,
  onComplete,
  onDelete,
  onRestore,
  onUploadDocument,
  onStartNextStep,
}: TenderCardProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  // Determine urgency level - Won/Awarded should not show deadline urgency
  const getUrgencyLevel = () => {
    // Don't show deadline urgency for completed/inactive statuses
    if (
      tender.status === "Lost" ||
      tender.status === "Archived" ||
      tender.status === "Trashed" ||
      tender.status === "Won" ||
      tender.status === "Awarded"
    ) {
      return null;
    }
    if (tender.daysLeft < 0) return "overdue";
    if (tender.daysLeft <= 3) return "critical";
    if (tender.daysLeft <= 7) return "urgent";
    if (tender.daysLeft <= 14) return "warning";
    return null;
  };

  const urgencyLevel = getUrgencyLevel();
  const hasDocumentGap =
    tender.documentsCount < tender.requiredDocuments.length;
  // Won and Awarded are now considered active
  const isActive =
    tender.status !== "Lost" &&
    tender.status !== "Archived" &&
    tender.status !== "Trashed";

  // Calculate primary action
  const getPrimaryAction = () => {
    if (!isActive) return null;

    // For Won/Awarded tenders, prioritize document completion
    if (tender.status === "Won" || tender.status === "Awarded") {
      if (hasDocumentGap) {
        return {
          label: "Complete Documentation",
          icon: Upload,
          action: () => onUploadDocument?.(tender.id),
          variant: "default" as const,
        };
      }
      return null;
    }

    if (urgencyLevel === "overdue" || urgencyLevel === "critical") {
      if (hasDocumentGap) {
        return {
          label: "Upload Missing Docs",
          icon: Upload,
          action: () => onUploadDocument?.(tender.id),
          variant: "destructive" as const,
        };
      }
      return {
        label: "Review & Submit",
        icon: CheckCircle,
        action: () => onComplete(tender.id),
        variant: "destructive" as const,
      };
    }

    if (hasDocumentGap) {
      return {
        label: "Add Documents",
        icon: Paperclip,
        action: () => onUploadDocument?.(tender.id),
        variant: "default" as const,
      };
    }

    if (tender.nextStep) {
      return {
        label: tender.nextStep,
        icon: Play,
        action: () => onStartNextStep?.(tender.id),
        variant: "default" as const,
      };
    }

    return null;
  };

  const primaryAction = getPrimaryAction();

  // Get urgency indicator
  const getUrgencyIndicator = () => {
    if (!urgencyLevel) return null;

    const configs = {
      overdue: {
        color: "bg-red-500",
        text: "Overdue",
        textColor: "text-red-700 dark:text-red-400",
        bgColor: "bg-red-50 dark:bg-red-950/30",
        borderColor: "border-red-200 dark:border-red-800",
      },
      critical: {
        color: "bg-red-500",
        text: `${tender.daysLeft}d left`,
        textColor: "text-red-700 dark:text-red-400",
        bgColor: "bg-red-50 dark:bg-red-950/30",
        borderColor: "border-red-200 dark:border-red-800",
      },
      urgent: {
        color: "bg-orange-500",
        text: `${tender.daysLeft}d left`,
        textColor: "text-orange-700 dark:text-orange-400",
        bgColor: "bg-orange-50 dark:bg-orange-950/30",
        borderColor: "border-orange-200 dark:border-orange-800",
      },
      warning: {
        color: "bg-amber-500",
        text: `${tender.daysLeft}d left`,
        textColor: "text-amber-700 dark:text-amber-400",
        bgColor: "bg-amber-50 dark:bg-amber-950/30",
        borderColor: "border-amber-200 dark:border-amber-800",
      },
    };

    return configs[urgencyLevel];
  };

  const urgencyIndicator = getUrgencyIndicator();

  // Show document gap banner for Won/Awarded tenders
  const showDocumentGapBanner =
    (tender.status === "Won" || tender.status === "Awarded") && hasDocumentGap;

  return (
    <Card
      className={`overflow-hidden transition-all py-2 border shadow-none ${
        isSelected ? "ring-2 ring-primary" : ""
      } ${
        urgencyIndicator ? `border-l-4 ${urgencyIndicator.borderColor}` : ""
      } ${
        showDocumentGapBanner
          ? "border-l-4 border-blue-200 dark:border-blue-800"
          : ""
      }`}
    >
      {/* Urgency Banner */}
      {urgencyIndicator && isActive && (
        <div className={`${urgencyIndicator.bgColor} px-4 py-1.5`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle
                className={`h-4 w-4 ${urgencyIndicator.textColor}`}
              />
              <span
                className={`text-sm font-medium ${urgencyIndicator.textColor}`}
              >
                {urgencyIndicator.text === "Overdue"
                  ? "Deadline Passed"
                  : `Deadline: ${urgencyIndicator.text}`}
              </span>
              {hasDocumentGap && (
                <>
                  <span className={urgencyIndicator.textColor}>•</span>
                  <span className={`text-sm ${urgencyIndicator.textColor}`}>
                    {tender.requiredDocuments.length - tender.documentsCount}{" "}
                    documents missing
                  </span>
                </>
              )}
            </div>
            {primaryAction && (
              <Button
                size="sm"
                variant={primaryAction.variant}
                onClick={primaryAction.action}
                className="h-7 text-xs gap-1.5"
              >
                <primaryAction.icon className="h-3.5 w-3.5" />
                {primaryAction.label}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Document Gap Banner for Won/Awarded */}
      {showDocumentGapBanner && (
        <div className="bg-blue-50 dark:bg-blue-950/30 px-4 py-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-blue-700 dark:text-blue-400" />
              <span className="text-sm font-medium text-blue-700 dark:text-blue-400">
                Documentation incomplete
              </span>
              <span className="text-blue-700 dark:text-blue-400">•</span>
              <span className="text-sm text-blue-700 dark:text-blue-400">
                {tender.requiredDocuments.length - tender.documentsCount}{" "}
                documents missing
              </span>
            </div>
            {primaryAction && (
              <Button
                size="sm"
                variant={primaryAction.variant}
                onClick={primaryAction.action}
                className="h-7 text-xs gap-1.5"
              >
                <primaryAction.icon className="h-3.5 w-3.5" />
                {primaryAction.label}
              </Button>
            )}
          </div>
        </div>
      )}

      <CardHeader className="px-4 py-0">
        <div className="flex items-start gap-2.5">
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) =>
              onSelect(tender.id, checked as boolean)
            }
            className="mt-1"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold line-clamp-2 leading-snug">
                  {tender.title}
                </h3>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                  <span className="font-mono">{tender.referenceCode}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  className={
                    statusColors[tender.status as keyof typeof statusColors]
                  }
                >
                  {tender.status}
                </Badge>
                <Link
                  href={`/projects/${tender.id}`}
                  className="inline-flex items-center underline text-primary hover:text-primary/80 focus:outline-none focus:underline ml-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  View
                  <svg
                    className="ml-1 h-4 w-8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 16 16"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 8h8m-3-3 3 3-3 3"
                    />
                  </svg>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onView(tender.id)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onEdit(tender.id)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    {onUploadDocument && isActive && (
                      <DropdownMenuItem
                        onClick={() => onUploadDocument(tender.id)}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Documents
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onComplete(tender.id)}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark Complete
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {tender.status === "Trashed" && onRestore ? (
                      <DropdownMenuItem onClick={() => onRestore(tender.id)}>
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Restore
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onClick={() => onDelete(tender.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0 px-4 pb-2.5 py-0">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-2">
          <div className="space-y-1">
            <div className="flex items-center text-xs text-muted-foreground">
              <Building2 className="h-3.5 w-3.5 mr-1.5" />
              Entity
            </div>
            <p className="font-medium text-sm line-clamp-1">
              {tender.procuringEntity}
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5 mr-1.5" />
              Deadline
            </div>
            <p className="font-medium text-sm">
              {new Date(tender.submissionDeadline).toLocaleDateString()}
            </p>
            <p
              className={`text-xs font-medium ${
                urgencyLevel === "overdue" || urgencyLevel === "critical"
                  ? "text-red-600 dark:text-red-400"
                  : urgencyLevel === "urgent"
                  ? "text-orange-600 dark:text-orange-400"
                  : "text-muted-foreground"
              }`}
            >
              {tender.daysLeft < 0
                ? `${Math.abs(tender.daysLeft)} days overdue`
                : `${tender.daysLeft} days left`}
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center text-xs text-muted-foreground">
              <DollarSign className="h-3.5 w-3.5 mr-1.5" />
              Est. Value
            </div>
            <p className="font-semibold text-sm">
              {tender.estimatedValue.toLocaleString()} {tender.currency}
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center text-xs text-muted-foreground">
              <FileText className="h-3.5 w-3.5 mr-1.5" />
              Documents
            </div>
            <div className="flex items-center gap-2">
              <p className="font-medium text-sm">
                {tender.documentsCount} / {tender.requiredDocuments.length}
              </p>
              {tender.documentsCount === tender.requiredDocuments.length ? (
                <CheckCheck className="h-4 w-4 text-green-600" />
              ) : (
                <Badge
                  variant="outline"
                  className="text-xs border-amber-500 text-amber-700 dark:text-amber-400"
                >
                  {tender.requiredDocuments.length - tender.documentsCount}{" "}
                  missing
                </Badge>
              )}
            </div>
            {false && (
              <div className="mt-1">
                <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${tender.progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Next Step CTA */}
        {tender.nextStep && isActive && !urgencyIndicator && !showDocumentGapBanner && (
          <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-2.5 mb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowRight className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                    Next Step
                  </p>
                  <p className="text-sm font-semibold text-blue-900 dark:text-blue-300">
                    {tender.nextStep}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="default"
                onClick={() => onStartNextStep?.(tender.id)}
                className="h-8 gap-1.5"
              >
                <Play className="h-3.5 w-3.5" />
                Start
              </Button>
            </div>
          </div>
        )}

        {/* Quick Actions Bar (for non-urgent items) */}
        {isActive && !urgencyIndicator && !showDocumentGapBanner && (
          <div className="flex gap-2 mb-2">
            {hasDocumentGap && onUploadDocument && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onUploadDocument(tender.id)}
                className="flex-1 h-8 text-xs gap-1.5"
              >
                <Upload className="h-3.5 w-3.5" />
                Add Documents
              </Button>
            )}
          </div>
        )}

        {/* Expandable Details */}
        <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-between h-8 text-xs"
            >
              {isExpanded ? "Show less" : "Show more details"}
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-2.5 pt-2 border-t mt-1.5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="space-y-1">
                <div className="flex items-center text-xs text-muted-foreground">
                  <Tag className="h-3.5 w-3.5 mr-1.5" />
                  Sector
                </div>
                <p className="text-sm">{tender.sector}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5 mr-1.5" />
                  Published
                </div>
                <p className="text-sm">
                  {new Date(tender.publishedDate).toLocaleDateString()}
                </p>
              </div>
            </div>

            {tender.requiredDocuments.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium text-muted-foreground">
                  Required Documents ({tender.documentsCount}/
                  {tender.requiredDocuments.length} completed)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tender.requiredDocuments.map((doc, index) => (
                    <Badge
                      key={doc}
                      variant={
                        index < tender.documentsCount ? "default" : "outline"
                      }
                      className={`text-xs py-0.5 ${
                        index < tender.documentsCount
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-300"
                          : ""
                      }`}
                    >
                      {index < tender.documentsCount && (
                        <CheckCheck className="h-3 w-3 mr-1" />
                      )}
                      {doc}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {tender.notes && (
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground mb-1">Notes</p>
                <p className="text-sm">{tender.notes}</p>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}