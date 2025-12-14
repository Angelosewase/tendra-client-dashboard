"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TenderTabProps } from "./types";
import {
  Calendar as CalendarIcon,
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
  Edit,
  Pencil,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
import { Id } from "@/convex/_generated/dataModel";

interface TenderOverviewTabProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

export default function TenderOverviewTab({
  tender,
  tenderId,
}: TenderOverviewTabProps) {
  const { user } = useAuthContext();
  const updateTender = useAction(api.tenders.updateTender);
  const [isSaving, setIsSaving] = useState(false);

  const formatDate = (value?: string) => {
    if (!value) return "—";
    const date = new Date(value);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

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

  // Helper function to handle updates
  const handleUpdate = async (updateData: any) => {
    if (!tenderId || !user?.id) {
      toast.error("Unable to save changes");
      return;
    }

    setIsSaving(true);
    try {
      await updateTender({
        id: tenderId,
        userId: user.id,
        ...updateData,
      });
      toast.success("Tender updated successfully");
      return true;
    } catch (error: any) {
      toast.error(error?.message || "Failed to update tender");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Edit Basic Info Dialog
  const EditBasicInfoDialog = () => {
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
      tenderTitle: tender.title,
      referenceCode: tender.referenceCode,
      procuringEntity: tender.client,
      category: tender.category,
    });

    const handleSave = async () => {
      const success = await handleUpdate({
        tenderTitle: formData.tenderTitle,
        referenceCode: formData.referenceCode,
        procuringEntity: formData.procuringEntity,
        category: formData.category,
      });
      if (success) setOpen(false);
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Pencil className="h-3 w-3" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Basic Information</DialogTitle>
            <DialogDescription>
              Update the basic information for this tender.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="tenderTitle">Tender Title</Label>
              <Input
                id="tenderTitle"
                value={formData.tenderTitle}
                onChange={(e) =>
                  setFormData({ ...formData, tenderTitle: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="referenceCode">Reference Code</Label>
              <Input
                id="referenceCode"
                value={formData.referenceCode}
                onChange={(e) =>
                  setFormData({ ...formData, referenceCode: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="procuringEntity">Procuring Entity</Label>
              <Input
                id="procuringEntity"
                value={formData.procuringEntity}
                onChange={(e) =>
                  setFormData({ ...formData, procuringEntity: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // Edit Description Dialog
  const EditDescriptionDialog = () => {
    const [open, setOpen] = useState(false);
    const [description, setDescription] = useState(tender.description || "");

    const handleSave = async () => {
      const success = await handleUpdate({
        description: description || undefined,
      });
      if (success) setOpen(false);
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Pencil className="h-3 w-3" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Description</DialogTitle>
            <DialogDescription>
              Update the description for this tender.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={8}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // Edit Internal Notes Dialog
  const EditNotesDialog = () => {
    const [open, setOpen] = useState(false);
    const [notes, setNotes] = useState(tender.notes || "");

    const handleSave = async () => {
      const success = await handleUpdate({ internalNotes: notes || undefined });
      if (success) setOpen(false);
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Pencil className="h-3 w-3" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Internal Notes</DialogTitle>
            <DialogDescription>
              Update the internal notes for this tender.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="notes">Internal Notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={8}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // Edit Location Dialog
  const EditLocationDialog = () => {
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
      region: tender.region || "",
      country: tender.country || "",
    });

    const handleSave = async () => {
      const success = await handleUpdate({
        region: formData.region || undefined,
        country: formData.country || undefined,
      });
      if (success) setOpen(false);
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Pencil className="h-3 w-3" />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Location</DialogTitle>
            <DialogDescription>
              Update the location information for this tender.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="region">Region</Label>
              <Input
                id="region"
                value={formData.region}
                onChange={(e) =>
                  setFormData({ ...formData, region: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={formData.country}
                onChange={(e) =>
                  setFormData({ ...formData, country: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // Edit Financial Dialog
  const EditFinancialDialog = () => {
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
      estimatedValue: tender.value,
      currency: tender.currency,
    });

    const handleSave = async () => {
      const success = await handleUpdate({
        estimatedValue: formData.estimatedValue,
        currency: formData.currency,
      });
      if (success) setOpen(false);
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Pencil className="h-3 w-3" />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Financial Information</DialogTitle>
            <DialogDescription>
              Update the financial information for this tender.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="estimatedValue">Estimated Value</Label>
              <Input
                id="estimatedValue"
                type="number"
                value={formData.estimatedValue}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    estimatedValue: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                value={formData.currency}
                onChange={(e) =>
                  setFormData({ ...formData, currency: e.target.value })
                }
                placeholder="USD"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // Edit Timeline Dialog - Single dialog for all timeline dates
  const EditTimelineDialog = () => {
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
      publishedDate: tender.publishedDate
        ? new Date(tender.publishedDate)
        : undefined,
      clarificationDeadline: tender.clarificationDeadline
        ? new Date(tender.clarificationDeadline)
        : undefined,
      submissionDeadline: tender.submissionDeadline
        ? new Date(tender.submissionDeadline)
        : undefined,
      openingDate: tender.openingDate
        ? new Date(tender.openingDate)
        : undefined,
      evaluationDate: tender.evaluationDate
        ? new Date(tender.evaluationDate)
        : undefined,
      awardDate: tender.awardDate ? new Date(tender.awardDate) : undefined,
    });

    const handleSave = async () => {
      const updateData: any = {
        publishedDate: formData.publishedDate
          ? formData.publishedDate.getTime()
          : undefined,
        clarificationDeadline: formData.clarificationDeadline
          ? formData.clarificationDeadline.getTime()
          : undefined,
        submissionDeadline: formData.submissionDeadline
          ? formData.submissionDeadline.getTime()
          : undefined,
        openingDate: formData.openingDate
          ? formData.openingDate.getTime()
          : undefined,
        evaluationDate: formData.evaluationDate
          ? formData.evaluationDate.getTime()
          : undefined,
        awardDate: formData.awardDate
          ? formData.awardDate.getTime()
          : undefined,
      };
      const success = await handleUpdate(updateData);
      if (success) setOpen(false);
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Pencil className="h-3 w-3" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Timeline</DialogTitle>
            <DialogDescription>
              Update all timeline dates for this tender.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Published Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-9",
                      !formData.publishedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.publishedDate
                      ? format(formData.publishedDate, "PPP")
                      : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.publishedDate}
                    onSelect={(date) =>
                      setFormData({ ...formData, publishedDate: date })
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Date when the tender is officially published
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Clarification Deadline
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-9",
                      !formData.clarificationDeadline && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.clarificationDeadline
                      ? format(formData.clarificationDeadline, "PPP")
                      : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.clarificationDeadline}
                    onSelect={(date) =>
                      setFormData({ ...formData, clarificationDeadline: date })
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Last date for bidders to request clarifications
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Submission Deadline</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-9",
                      !formData.submissionDeadline && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.submissionDeadline
                      ? format(formData.submissionDeadline, "PPP")
                      : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.submissionDeadline}
                    onSelect={(date) =>
                      setFormData({ ...formData, submissionDeadline: date })
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Final date and time for bid submissions
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Opening Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-9",
                      !formData.openingDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.openingDate
                      ? format(formData.openingDate, "PPP")
                      : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.openingDate}
                    onSelect={(date) =>
                      setFormData({ ...formData, openingDate: date })
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Date when bids will be opened publicly
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Evaluation Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-9",
                      !formData.evaluationDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.evaluationDate
                      ? format(formData.evaluationDate, "PPP")
                      : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.evaluationDate}
                    onSelect={(date) =>
                      setFormData({ ...formData, evaluationDate: date })
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Expected date for bid evaluation completion
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Award Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-9",
                      !formData.awardDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.awardDate
                      ? format(formData.awardDate, "PPP")
                      : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.awardDate}
                    onSelect={(date) =>
                      setFormData({ ...formData, awardDate: date })
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Date when the tender is awarded
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // Filter out null/undefined dates and sort by date
  const timelineEvents = [
    {
      label: "Published",
      value: tender.publishedDate,
      icon: FileText,
      field: "publishedDate",
    },
    {
      label: "Clarifications Close",
      value: tender.clarificationDeadline,
      icon: Clock,
      field: "clarificationDeadline",
    },
    {
      label: "Submission Deadline",
      value: tender.submissionDeadline,
      icon: AlertCircle,
      isUrgent: getDeadlineUrgency(tender.submissionDeadline) === "urgent",
      field: "submissionDeadline",
    },
    {
      label: "Opening",
      value: tender.openingDate,
      icon: CalendarIcon,
      field: "openingDate",
    },
    {
      label: "Evaluation",
      value: tender.evaluationDate,
      icon: CheckCircle2,
      field: "evaluationDate",
    },
    {
      label: "Award",
      value: tender.awardDate,
      icon: ArrowRight,
      field: "awardDate",
    },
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
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight mb-2">
                {tender.referenceCode}
              </h1>
              <p className="text-base text-muted-foreground">{tender.client}</p>
            </div>
            {tenderId && user?.id && <EditBasicInfoDialog />}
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
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Description
                  </h2>
                  {tenderId && user?.id && <EditDescriptionDialog />}
                </div>
                <p className="text-sm leading-relaxed text-foreground">
                  {tender.description}
                </p>
              </div>
            )}
            {tender.notes && (
              <div className="space-y-3">
                {tender.description && <Separator />}
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Internal Notes
                  </h2>
                  {tenderId && user?.id && <EditNotesDialog />}
                </div>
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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wide">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Location</span>
                </div>
                {tenderId && user?.id && <EditLocationDialog />}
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
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Financial Overview
          </h2>
          {tenderId && user?.id && <EditFinancialDialog />}
        </div>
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
        <div className="flex items-center justify-between w-full">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Timeline
          </h2>
          {tenderId && user?.id && <EditTimelineDialog />}
        </div>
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
                        "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all -ml-3 bg-primary text-white border-primary"
                      )}
                    >
                      {Icon && <Icon className={cn("h-6 w-6")} />}
                    </div>
                  </div>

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
