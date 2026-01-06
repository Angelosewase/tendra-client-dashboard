"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { TenderTabProps } from "./types";
import {
  CheckCircle2,
  XCircle,
  Ban,
  Clock,
  Calendar as CalendarIcon,
  MessageSquare,
  Lightbulb,
  Save,
  Edit2,
  X,
  DollarSign,
  FileX,
  AlertTriangle,
  Users,
  XOctagon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
import { Id } from "@/convex/_generated/dataModel";

interface TenderOutcomeTabProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

const outcomeOptions = [
  { 
    value: "Won", 
    label: "Won", 
    icon: CheckCircle2, 
    color: "text-green-600",
    bgColor: "bg-green-50",
    badgeColor: "bg-green-100 text-green-800 border-green-200",
  },
  { 
    value: "Lost", 
    label: "Lost", 
    icon: XCircle, 
    color: "text-red-600",
    bgColor: "bg-red-50",
    badgeColor: "bg-red-100 text-red-800 border-red-200",
  },
  { 
    value: "Cancelled", 
    label: "Cancelled", 
    icon: Ban, 
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    badgeColor: "bg-orange-100 text-orange-800 border-orange-200",
  },
  { 
    value: "Pending", 
    label: "Pending", 
    icon: Clock, 
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    badgeColor: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
];

const lossReasonOptions = [
  {
    value: "price_too_high",
    label: "Price Too High",
    description: "Our bid was higher than the winning bid",
    icon: DollarSign,
  },
  {
    value: "technical_requirements",
    label: "Technical Requirements",
    description: "Did not meet technical specifications",
    icon: FileX,
  },
  {
    value: "missing_documentation",
    label: "Missing Documentation",
    description: "Required documents were incomplete or missing",
    icon: AlertTriangle,
  },
  {
    value: "another_bidder_selected",
    label: "Another Bidder Selected",
    description: "Client selected a different bidder",
    icon: Users,
  },
  {
    value: "tender_cancelled",
    label: "Tender Cancelled",
    description: "The tender was cancelled by the client",
    icon: XOctagon,
  },
  {
    value: "other",
    label: "Other",
    description: "Other reason not listed",
    icon: XCircle,
  },
];

export default function TenderOutcomeTab({
  tender,
  tenderId,
}: TenderOutcomeTabProps) {
  const { user } = useAuthContext();
  const updateTender = useAction(api.tenders.updateTender);
  const [isSaving, setIsSaving] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    outcome: tender.outcome || "",
    outcomeDate: tender.outcomeDate
      ? new Date(tender.outcomeDate)
      : undefined,
    lossReason: tender.lossReason || "",
    outcomeComments: tender.outcomeComments || "",
    outcomeInsights: tender.outcomeInsights || "",
  });

  // Update form data when tender prop changes
  useEffect(() => {
    setFormData({
      outcome: tender.outcome || "",
      outcomeDate: tender.outcomeDate
        ? new Date(tender.outcomeDate)
        : undefined,
      lossReason: tender.lossReason || "",
      outcomeComments: tender.outcomeComments || "",
      outcomeInsights: tender.outcomeInsights || "",
    });
    setEditingField(null);
  }, [tender]);

  // Map outcome to status
  const getStatusFromOutcome = (outcome: string): string | undefined => {
    switch (outcome) {
      case "Won":
        return "Awarded";
      case "Lost":
        return "Lost";
      case "Cancelled":
        return "Cancelled";
      case "Pending":
        // Don't change status for pending
        return undefined;
      default:
        return undefined;
    }
  };

  const handleSave = async () => {
    if (!tenderId || !user?.id) {
      toast.error("Unable to save changes");
      return;
    }

    setIsSaving(true);
    try {
      const statusUpdate = formData.outcome ? getStatusFromOutcome(formData.outcome) : undefined;
      
      const updateData: any = {
        outcome: formData.outcome || undefined,
        outcomeDate: formData.outcomeDate
          ? formData.outcomeDate.getTime()
          : undefined,
        lossReason: formData.lossReason || undefined,
        outcomeComments: formData.outcomeComments || undefined,
        outcomeInsights: formData.outcomeInsights || undefined,
      };

      // Update status if outcome is set and maps to a status
      if (statusUpdate) {
        updateData.status = statusUpdate;
      }

      await updateTender({
        id: tenderId,
        userId: user.id,
        ...updateData,
      });
      toast.success("Outcome saved successfully");
      setEditingField(null);
    } catch (error: any) {
      toast.error(error?.message || "Failed to update outcome");
    } finally {
      setIsSaving(false);
    }
  };

  const selectedOutcome = outcomeOptions.find(
    (opt) => opt.value === formData.outcome
  );

  const hasChanges =
    formData.outcome !== (tender.outcome || "") ||
    formData.lossReason !== (tender.lossReason || "") ||
    formData.outcomeComments !== (tender.outcomeComments || "") ||
    formData.outcomeInsights !== (tender.outcomeInsights || "") ||
    (formData.outcomeDate?.getTime() !==
      (tender.outcomeDate ? new Date(tender.outcomeDate).getTime() : undefined));

  const canEdit = tenderId && user?.id;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-10">
      {/* Header with Save Button */}
      <div className="flex items-start justify-between border-b pb-4">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight mb-1">
            Tender Outcome
          </h2>
          <p className="text-muted-foreground text-sm">
            Final results and lessons learned
          </p>
        </div>
        {canEdit && hasChanges && (
          <Button
            onClick={handleSave}
            disabled={isSaving}
            size="sm"
            className="transition-all"
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        )}
      </div>

      {/* Outcome Status - Prominent Display */}
      <div className="space-y-4">
        {canEdit && !formData.outcome ? (
          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Select Outcome</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {outcomeOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    onClick={() => setFormData({ 
                      ...formData, 
                      outcome: option.value,
                      lossReason: option.value === "Lost" ? formData.lossReason : "" 
                    })}
                    className={cn(
                      "relative p-5 rounded-xl border-2 border-dashed transition-all duration-200",
                      "hover:scale-[1.02] hover:shadow-md active:scale-[0.98]",
                      "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary",
                      option.bgColor,
                      option.badgeColor.replace("bg-", "border-").replace(" text-", " ")
                    )}
                  >
                    <div className="flex flex-col items-center gap-2.5">
                      <Icon className={cn("h-7 w-7", option.color)} />
                      <span className="font-semibold text-sm">{option.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : selectedOutcome ? (
          <div className={cn(
            "relative p-6 rounded-2xl border-2 transition-all",
            selectedOutcome.bgColor,
            selectedOutcome.badgeColor.replace("bg-", "border-").split(" ")[0]
          )}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-3 rounded-xl",
                  selectedOutcome.badgeColor
                )}>
                  <selectedOutcome.icon className={cn("h-8 w-8", selectedOutcome.color)} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Final Outcome</p>
                  <h3 className="text-2xl font-bold">{selectedOutcome.label}</h3>
                  {formData.outcomeDate && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <CalendarIcon className="h-4 w-4" />
                      <span>{format(formData.outcomeDate, "PPP")}</span>
                    </div>
                  )}
                </div>
              </div>
              {canEdit && (
                <div className="flex items-center gap-2">
                  {!formData.outcomeDate && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8">
                          <CalendarIcon className="h-4 w-4 mr-1" />
                          Add Date
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                          mode="single"
                          selected={formData.outcomeDate}
                          onSelect={(date) =>
                            setFormData({ ...formData, outcomeDate: date })
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                  <button
                    onClick={() => {
                      setFormData({ ...formData, outcome: "" });
                      setEditingField("outcome");
                    }}
                    className="p-1.5 rounded-md hover:bg-black/5 transition-colors"
                  >
                    <Edit2 className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No outcome recorded yet</p>
          </div>
        )}
      </div>

      {/* Loss Reason - Show when Lost is selected */}
      {formData.outcome === "Lost" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Reason for Loss</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Select the primary reason why this tender was lost
              </p>
            </div>
            {canEdit && formData.lossReason && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFormData({ ...formData, lossReason: "" })}
                className="h-8"
              >
                <Edit2 className="h-4 w-4 mr-1" />
                Change
              </Button>
            )}
          </div>

          {canEdit && !formData.lossReason ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {lossReasonOptions.map((reason) => {
                const Icon = reason.icon;
                return (
                  <button
                    key={reason.value}
                    onClick={() => setFormData({ ...formData, lossReason: reason.value })}
                    className={cn(
                      "relative p-4 rounded-xl border-2 border-dashed transition-all duration-200 text-left",
                      "hover:scale-[1.02] hover:shadow-md hover:border-primary/50 active:scale-[0.98]",
                      "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary",
                      "bg-muted/30 hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-background">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm mb-1">{reason.label}</div>
                        <div className="text-xs text-muted-foreground line-clamp-2">
                          {reason.description}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : formData.lossReason ? (
            (() => {
              const selectedReason = lossReasonOptions.find(
                (r) => r.value === formData.lossReason
              );
              if (!selectedReason) return null;
              const Icon = selectedReason.icon;
              return (
                <div className="p-5 rounded-xl border-2 bg-red-50 border-red-200">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-red-100">
                      <Icon className="h-6 w-6 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-base mb-1">{selectedReason.label}</div>
                      <div className="text-sm text-muted-foreground">{selectedReason.description}</div>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : null}
        </div>
      )}

      {/* Comments Section - Inline Editing */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-semibold">
            <MessageSquare className="h-5 w-5 text-muted-foreground" />
            Comments
          </div>
          {canEdit && !editingField && formData.outcomeComments && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditingField("comments")}
              className="h-8"
            >
              <Edit2 className="h-4 w-4 mr-1" />
              Edit
            </Button>
          )}
        </div>

        {editingField === "comments" || (!formData.outcomeComments && canEdit) ? (
          <div className="space-y-2">
            <Textarea
              value={formData.outcomeComments}
              onChange={(e) =>
                setFormData({ ...formData, outcomeComments: e.target.value })
              }
              onBlur={() => {
                if (formData.outcomeComments === (tender.outcomeComments || "")) {
                  setEditingField(null);
                }
              }}
              placeholder="Add your comments about the outcome..."
              className="min-h-[140px] text-base leading-relaxed resize-none"
              autoFocus
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFormData({ ...formData, outcomeComments: tender.outcomeComments || "" });
                  setEditingField(null);
                }}
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={isSaving}
              >
                Save
              </Button>
            </div>
          </div>
        ) : formData.outcomeComments ? (
          <div
            className={cn(
              "prose prose-sm max-w-none",
              "text-base leading-relaxed text-foreground",
              canEdit && "cursor-text hover:bg-muted/30 rounded-lg p-4 transition-colors",
              "whitespace-pre-wrap"
            )}
            onClick={() => canEdit && setEditingField("comments")}
          >
            {formData.outcomeComments}
          </div>
        ) : (
          <div
            onClick={() => canEdit && setEditingField("comments")}
            className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground cursor-pointer hover:border-primary/50 transition-colors"
          >
            <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Click to add comments</p>
          </div>
        )}
      </div>

      {/* Insights Section - Inline Editing */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-semibold">
            <Lightbulb className="h-5 w-5 text-muted-foreground" />
            Insights & Lessons Learned
          </div>
          {canEdit && !editingField && formData.outcomeInsights && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditingField("insights")}
              className="h-8"
            >
              <Edit2 className="h-4 w-4 mr-1" />
              Edit
            </Button>
          )}
        </div>

        {editingField === "insights" || (!formData.outcomeInsights && canEdit) ? (
          <div className="space-y-2">
            <Textarea
              value={formData.outcomeInsights}
              onChange={(e) =>
                setFormData({ ...formData, outcomeInsights: e.target.value })
              }
              onBlur={() => {
                if (formData.outcomeInsights === (tender.outcomeInsights || "")) {
                  setEditingField(null);
                }
              }}
              placeholder="Capture key insights, lessons learned, or recommendations for future tenders..."
              className="min-h-[220px] text-base leading-relaxed resize-none"
              autoFocus
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFormData({ ...formData, outcomeInsights: tender.outcomeInsights || "" });
                  setEditingField(null);
                }}
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={isSaving}
              >
                Save
              </Button>
            </div>
          </div>
        ) : formData.outcomeInsights ? (
          <div
            className={cn(
              "prose prose-sm max-w-none",
              "text-base leading-relaxed text-foreground",
              canEdit && "cursor-text hover:bg-muted/30 rounded-lg p-4 transition-colors",
              "whitespace-pre-wrap"
            )}
            onClick={() => canEdit && setEditingField("insights")}
          >
            {formData.outcomeInsights}
          </div>
        ) : (
          <div
            onClick={() => canEdit && setEditingField("insights")}
            className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground cursor-pointer hover:border-primary/50 transition-colors"
          >
            <Lightbulb className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Click to add insights and lessons learned</p>
          </div>
        )}
      </div>
    </div>
  );
}
