"use client";

import type React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Info, Check, Loader2, AlertCircle, Plus, X } from "lucide-react";

interface TenderFormData {
  // Basic Information
  tenderTitle: string;
  referenceCode: string;
  description: string;
  category: string;
  procuringEntity: string;
  country: string;
  region: string;
  tenderType: string;
  // Timeline
  publishedDate: Date | undefined;
  clarificationDeadline: Date | undefined;
  submissionDeadline: Date | undefined;
  openingDate: Date | undefined;
  evaluationDate: Date | undefined;
  awardDate: Date | undefined;
  // Financials
  currency: string;
  estimatedValue: string;
  bidSecurityRequired: boolean;
  bidSecurityAmount: string;
  paymentTerms: string;
  fundingSource: string;
  // Requirements
  eligibilityCriteria: string[]; // Array of eligibility criteria
  requiredDocuments: string[]; // Array of document names
  technicalRequirements: string[]; // Array of technical requirements
  submissionFormat: string;
  submissionInstructions: string;
  // Status & Tracking
  status: string;
  nextStep: string;
  assignedUser: string;
  internalNotes: string;
  // Communication
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  externalLinks: string;
}

export function TenderRegistrationForm() {
  const router = useRouter();
  const { user, token } = useAuthContext();
  const createTender = useAction(api.tenders.createTender);

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<TenderFormData>({
    tenderTitle: "",
    referenceCode: "",
    description: "",
    category: "",
    procuringEntity: "",
    country: "rwanda",
    region: "",
    tenderType: "",
    publishedDate: undefined,
    clarificationDeadline: undefined,
    submissionDeadline: undefined,
    openingDate: undefined,
    evaluationDate: undefined,
    awardDate: undefined,
    currency: "rwf",
    estimatedValue: "",
    bidSecurityRequired: false,
    bidSecurityAmount: "",
    paymentTerms: "",
    fundingSource: "",
    eligibilityCriteria: [],
    requiredDocuments: [],
    technicalRequirements: [],
    submissionFormat: "",
    submissionInstructions: "",
    status: "draft",
    nextStep: "",
    assignedUser: "",
    internalNotes: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
    externalLinks: "",
  });

  const totalSteps = 6;
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  const steps = [
    { number: 1, title: "Basic Info", description: "Core details" },
    { number: 2, title: "Timeline", description: "Dates & deadlines" },
    { number: 3, title: "Financials", description: "Budget & payment" },
    { number: 4, title: "Requirements", description: "Eligibility & docs" },
    { number: 5, title: "Status", description: "Tracking info" },
    { number: 6, title: "Communication", description: "Contact & files" },
  ];

  const updateFormData = (field: keyof TenderFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const convertDateToTimestamp = (date: Date | undefined): number | undefined => {
    return date ? date.getTime() : undefined;
  };

  const prepareTenderData = (isDraft: boolean = false) => {
    const requiredDocs = formData.requiredDocuments
      .filter((name) => name.trim() !== "")
      .map((name) => ({
        name: name.trim(),
        required: true,
      }));

    return {
      tenderTitle: formData.tenderTitle || undefined,
      referenceCode: formData.referenceCode || undefined,
      description: formData.description || undefined,
      category: formData.category || undefined,
      procuringEntity: formData.procuringEntity || undefined,
      country: formData.country || undefined,
      region: formData.region || undefined,
      tenderType: formData.tenderType || undefined,
      publishedDate: convertDateToTimestamp(formData.publishedDate),
      clarificationDeadline: convertDateToTimestamp(formData.clarificationDeadline),
      submissionDeadline: convertDateToTimestamp(formData.submissionDeadline),
      openingDate: convertDateToTimestamp(formData.openingDate),
      evaluationDate: convertDateToTimestamp(formData.evaluationDate),
      awardDate: convertDateToTimestamp(formData.awardDate),
      currency: formData.currency || undefined,
      estimatedValue: formData.estimatedValue ? parseFloat(formData.estimatedValue) : undefined,
      bidSecurityRequired: formData.bidSecurityRequired || undefined,
      bidSecurityAmount: formData.bidSecurityAmount ? parseFloat(formData.bidSecurityAmount) : undefined,
      paymentTerms: formData.paymentTerms || undefined,
      fundingSource: formData.fundingSource || undefined,
      eligibilityCriteria: formData.eligibilityCriteria.filter((criteria) => criteria.trim() !== "").length > 0
        ? formData.eligibilityCriteria.filter((criteria) => criteria.trim() !== "")
        : undefined,
      requiredDocuments: requiredDocs.length > 0 ? requiredDocs : undefined,
      technicalRequirements: formData.technicalRequirements.filter((req) => req.trim() !== "").length > 0
        ? formData.technicalRequirements.filter((req) => req.trim() !== "")
        : undefined,
      submissionFormat: formData.submissionFormat || undefined,
      submissionInstructions: formData.submissionInstructions || undefined,
      status: isDraft ? "draft" : formData.status || "draft",
      nextStep: formData.nextStep || undefined,
      assignedUser: formData.assignedUser || undefined,
      internalNotes: formData.internalNotes || undefined,
      contactPerson: formData.contactPerson || undefined,
      contactEmail: formData.contactEmail || undefined,
      contactPhone: formData.contactPhone || undefined,
      externalLinks: formData.externalLinks || undefined,
    };
  };

  const validateCurrentStep = (): boolean => {
    if (currentStep === 1) {
      if (!formData.tenderTitle.trim()) {
        setError("Tender title is required");
        return false;
      }
      if (!formData.referenceCode.trim()) {
        setError("Reference code is required");
        return false;
      }
      if (!formData.description.trim()) {
        setError("Description is required");
        return false;
      }
    }
    if (currentStep === 2) {
      if (!formData.submissionDeadline) {
        setError("Submission deadline is required");
        return false;
      }
    }
    return true;
  };

  const handleSaveDraft = async () => {
    if (!user?.id) {
      toast.error("Please log in to save your tender");
      return;
    }

    setIsSavingDraft(true);
    setError(null);

    try {
      const tenderData = prepareTenderData(true);
      await createTender({
        token: token || undefined,
        userId: user.id,
        ...tenderData,
      });

      toast.success("Tender saved as draft successfully!");
      router.push("/projects");
    } catch (err: any) {
      const errorMessage = err?.message || "Failed to save tender. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handlePrimaryAction = async () => {
    if (isLastStep) {
      if (!user?.id) {
        toast.error("Please log in to submit your tender");
        return;
      }

      if (!validateCurrentStep()) {
        return;
      }

      setIsSubmitting(true);
      setError(null);

      try {
        const tenderData = prepareTenderData(false);
        const tenderCode = await createTender({
          token: token || undefined,
          userId: user.id,
          ...tenderData,
        });

        toast.success("Tender registered successfully!");
        router.push(`/projects/${tenderCode}`);
      } catch (err: any) {
        const errorMessage = err?.message || "Failed to register tender. Please try again.";
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!validateCurrentStep()) {
      return;
    }

    nextStep();
  };

  return (
    <div className="min-h-screen ">
      <div className="max-w-7xl mx-auto px-6 pb-8">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-xl font-semibold  mb-2">Register New project</h1>
        </div>

        <div className="flex items-start  relative">
          {/* Vertical Step Indicator - Fixed positioning */}
          <div className="hidden lg:block w-72 flex-shrink-0">
            <div className="fixed w-72 ">
              <div className="border-r  p-6">
                <div className="text-xs font-semibold  uppercase tracking-wide mb-6">
                  Progress
                </div>
                <div className="relative">
                  {steps.map((step, index) => (
                    <div key={step.number} className="relative">
                      <div
                        className={cn(
                          "flex items-start gap-3 p-3 rounded-md transition-all cursor-pointer relative z-10",
                          currentStep === step.number
                            ? "bg-sidebar"
                            : "hover:bg-sidebar"
                        )}
                        onClick={() => setCurrentStep(step.number)}
                      >
                        <div
                          className={cn(
                            "flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 text-xs font-semibold transition-colors",
                            currentStep === step.number
                              ? "bg-[#58a6ff] text-white"
                              : currentStep > step.number
                              ? "bg-[#238636] text-white"
                              : "bg-transparent border-2"
                          )}
                        >
                          {currentStep > step.number ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            step.number
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={cn(
                              "text-sm font-medium leading-tight",
                              currentStep === step.number
                                ? "text-[#58a6ff]"
                                : ""
                            )}
                          >
                            {step.title}
                          </p>
                          <p className="text-xs text-[#8b949e] mt-1">
                            {step.description}
                          </p>
                        </div>
                      </div>
                      {/* Vertical line connector */}
                      {index < steps.length - 1 && (
                        <div
                          className={cn(
                            "absolute left-[27px] top-[52px] w-0.5 h-6 transition-colors",
                            currentStep > step.number
                              ? "bg-[#238636]"
                              : "bg-[#30363d]"
                          )}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 rounded-none border-l ">
            <div className="p-6 border-b ">
              <h2 className="text-xl font-semibold  mb-1">
                {currentStep === 1 && "Basic Information"}
                {currentStep === 2 && "Timeline & Deadlines"}
                {currentStep === 3 && "Financial Details"}
                {currentStep === 4 && "Requirements & Documentation"}
                {currentStep === 5 && "Status & Tracking"}
                {currentStep === 6 && "Communication & Contact"}
              </h2>
              <p className="text-sm ">
                {currentStep === 1 &&
                  "Enter the core details of your tender including title, category, and procuring entity"}
                {currentStep === 2 &&
                  "Set important dates and deadlines for the tender process"}
                {currentStep === 3 &&
                  "Specify budget, currency, and payment information for this tender"}
                {currentStep === 4 &&
                  "Define eligibility criteria and technical requirements for bidders"}
                {currentStep === 5 &&
                  "Configure internal tracking, status updates, and workflow information"}
                {currentStep === 6 &&
                  "Add contact information for bidder inquiries"}
              </p>
            </div>

            <div className="p-6">
              {error && (
                <Alert variant="destructive" className="mb-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <form className="space-y-6">
                {/* Step 1: Basic Information */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="p-4  rounded-md border  flex items-start gap-2">
                      <Info className="h-4 w-4 text-[#58a6ff] mt-0.5 flex-shrink-0" />
                      <p className="text-sm ">
                        Fields marked with * are required. Ensure all mandatory
                        information is accurate before proceeding.
                      </p>
                    </div>

                    <div className="space-y-5">
                      <div className="space-y-2">
                        <Label
                          htmlFor="tenderTitle"
                          className="text-sm font-medium "
                        >
                          Tender Title *
                        </Label>
                        <Input
                          id="tenderTitle"
                          placeholder="e.g., Supply of Laptops for ICT Lab"
                          required
                          value={formData.tenderTitle}
                          onChange={(e) => updateFormData("tenderTitle", e.target.value)}
                          className="   placeholder:text-[#484f58] h-9"
                        />
                        <p className="text-xs ">
                          Provide a clear, descriptive title for the tender
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="referenceCode"
                          className="text-sm font-medium "
                        >
                          Reference Code *
                        </Label>
                        <Input
                          id="referenceCode"
                          placeholder="e.g., REB/PROC/ICT/2025/04"
                          required
                          value={formData.referenceCode}
                          onChange={(e) => updateFormData("referenceCode", e.target.value)}
                          className="   placeholder:text-[#484f58] h-9"
                        />
                        <p className="text-xs ">
                          Unique identifier for tracking and reference purposes
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="description"
                          className="text-sm font-medium "
                        >
                          Description *
                        </Label>
                        <Textarea
                          id="description"
                          placeholder="Provide a detailed description of the tender scope, deliverables, and objectives..."
                          rows={4}
                          required
                          value={formData.description}
                          onChange={(e) => updateFormData("description", e.target.value)}
                          className="resize-none    placeholder:text-[#484f58]"
                        />
                        <p className="text-xs ">
                          Include key details about what is being procured and
                          expected outcomes
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <Label
                            htmlFor="category"
                            className="text-sm font-medium "
                          >
                            Category / Sector *
                          </Label>
                          <Select
                            value={formData.category}
                            onValueChange={(value) => updateFormData("category", value)}
                          >
                            <SelectTrigger id="category" className="w-full h-9">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent className="">
                              <SelectItem value="ict" className="">
                                ICT & Technology
                              </SelectItem>
                              <SelectItem value="construction" className="">
                                Construction & Infrastructure
                              </SelectItem>
                              <SelectItem value="consultancy" className="">
                                Consultancy Services
                              </SelectItem>
                              <SelectItem value="agriculture" className="">
                                Agriculture & Food
                              </SelectItem>
                              <SelectItem value="healthcare" className="">
                                Healthcare & Medical
                              </SelectItem>
                              <SelectItem value="education" className="">
                                Education & Training
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-xs ">
                            Select the primary sector for this procurement
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="procuringEntity"
                            className="text-sm font-medium "
                          >
                            Procuring Entity *
                          </Label>
                          <Input
                            id="procuringEntity"
                            placeholder="e.g., Rwanda Education Board"
                            required
                            value={formData.procuringEntity}
                            onChange={(e) => updateFormData("procuringEntity", e.target.value)}
                            className="   placeholder:text-[#484f58] h-9"
                          />
                          <p className="text-xs ">
                            Name of the organization issuing this tender
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <Label
                            htmlFor="country"
                            className="text-sm font-medium "
                          >
                            Country
                          </Label>
                          <Select
                            value={formData.country}
                            onValueChange={(value) => updateFormData("country", value)}
                          >
                            <SelectTrigger id="country" className="w-full h-9">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="">
                              <SelectItem value="rwanda" className="">
                                Rwanda
                              </SelectItem>
                              <SelectItem value="kenya" className="">
                                Kenya
                              </SelectItem>
                              <SelectItem value="uganda" className="">
                                Uganda
                              </SelectItem>
                              <SelectItem value="tanzania" className="">
                                Tanzania
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label
                            htmlFor="region"
                            className="text-sm font-medium "
                          >
                            Region / District
                          </Label>
                          <Select
                            value={formData.region}
                            onValueChange={(value) => updateFormData("region", value)}
                          >
                            <SelectTrigger id="region" className="w-full h-9">
                              <SelectValue placeholder="Select region" />
                            </SelectTrigger>
                            <SelectContent className="">
                              <SelectItem value="kigali-gasabo" className="">
                                Kigali City / Gasabo
                              </SelectItem>
                              <SelectItem value="kigali-kicukiro" className="">
                                Kigali City / Kicukiro
                              </SelectItem>
                              <SelectItem
                                value="kigali-nyarugenge"
                                className=""
                              >
                                Kigali City / Nyarugenge
                              </SelectItem>
                              <SelectItem value="eastern" className="">
                                Eastern Province
                              </SelectItem>
                              <SelectItem value="western" className="">
                                Western Province
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="tenderType"
                          className="text-sm font-medium "
                        >
                          Tender Type *
                        </Label>
                        <Select
                          value={formData.tenderType}
                          onValueChange={(value) => updateFormData("tenderType", value)}
                        >
                          <SelectTrigger id="tenderType" className="w-full h-9">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent className="">
                            <SelectItem value="open" className="">
                              Open Bidding
                            </SelectItem>
                            <SelectItem value="restricted" className="">
                              Restricted Bidding
                            </SelectItem>
                            <SelectItem value="rfq" className="">
                              Request for Quotation (RFQ)
                            </SelectItem>
                            <SelectItem value="rfp" className="">
                              Request for Proposal (RFP)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs ">
                          Choose the procurement method for this tender
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Timeline */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div className="p-4  rounded-md border  flex items-start gap-2">
                      <Info className="h-4 w-4 text-[#58a6ff] mt-0.5 flex-shrink-0" />
                      <p className="text-sm ">
                        Set realistic deadlines to allow sufficient time for
                        bidders to prepare quality submissions.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium ">
                          Published Date *
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-9   hover:",
                                !formData.publishedDate && "text-[#484f58]",
                                formData.publishedDate && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {formData.publishedDate
                                ? format(formData.publishedDate, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={formData.publishedDate}
                              onSelect={(date) => updateFormData("publishedDate", date)}
                              initialFocus
                              className=""
                            />
                          </PopoverContent>
                        </Popover>
                        <p className="text-xs ">
                          Date when the tender is officially published
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium ">
                          Clarification Deadline
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-9   hover:",
                                !formData.clarificationDeadline && "text-[#484f58]",
                                formData.clarificationDeadline && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {formData.clarificationDeadline
                                ? format(formData.clarificationDeadline, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={formData.clarificationDeadline}
                              onSelect={(date) => updateFormData("clarificationDeadline", date)}
                              initialFocus
                              className=""
                            />
                          </PopoverContent>
                        </Popover>
                        <p className="text-xs ">
                          Last date for bidders to request clarifications
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium ">
                          Submission Deadline *
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-9   hover:",
                                !formData.submissionDeadline && "text-[#484f58]",
                                formData.submissionDeadline && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {formData.submissionDeadline
                                ? format(formData.submissionDeadline, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={formData.submissionDeadline}
                              onSelect={(date) => updateFormData("submissionDeadline", date)}
                              initialFocus
                              className=""
                            />
                          </PopoverContent>
                        </Popover>
                        <p className="text-xs ">
                          Final date and time for bid submissions
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium ">
                          Opening Date
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-9   hover:",
                                !formData.openingDate && "text-[#484f58]",
                                formData.openingDate && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {formData.openingDate
                                ? format(formData.openingDate, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={formData.openingDate}
                              onSelect={(date) => updateFormData("openingDate", date)}
                              initialFocus
                              className=""
                            />
                          </PopoverContent>
                        </Popover>
                        <p className="text-xs ">
                          Date when bids will be opened publicly
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium ">
                          Evaluation Date
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-9   hover:",
                                !formData.evaluationDate && "text-[#484f58]",
                                formData.evaluationDate && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {formData.evaluationDate
                                ? format(formData.evaluationDate, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={formData.evaluationDate}
                              onSelect={(date) => updateFormData("evaluationDate", date)}
                              initialFocus
                              className=""
                            />
                          </PopoverContent>
                        </Popover>
                        <p className="text-xs ">
                          Expected date for bid evaluation completion
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium ">
                          Award Date
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal h-9   hover:",
                                !formData.awardDate && "text-[#484f58]",
                                formData.awardDate && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {formData.awardDate
                                ? format(formData.awardDate, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={formData.awardDate}
                              onSelect={(date) => updateFormData("awardDate", date)}
                              initialFocus
                              className=""
                            />
                          </PopoverContent>
                        </Popover>
                        <p className="text-xs ">
                          Anticipated contract award date
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Financials */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div className="p-4  rounded-md border  flex items-start gap-2">
                      <Info className="h-4 w-4 text-[#58a6ff] mt-0.5 flex-shrink-0" />
                      <p className="text-sm ">
                        Provide accurate financial information to help bidders
                        prepare appropriate proposals.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="space-y-2">
                        <Label
                          htmlFor="currency"
                          className="text-sm font-medium "
                        >
                          Currency *
                        </Label>
                        <Select
                          value={formData.currency}
                          onValueChange={(value) => updateFormData("currency", value)}
                        >
                          <SelectTrigger id="currency" className=" w-full  h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="">
                            <SelectItem value="rwf" className="">
                              RWF - Rwandan Franc
                            </SelectItem>
                            <SelectItem value="usd" className="">
                              USD - US Dollar
                            </SelectItem>
                            <SelectItem value="eur" className="">
                              EUR - Euro
                            </SelectItem>
                            <SelectItem value="gbp" className="">
                              GBP - British Pound
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label
                          htmlFor="estimatedValue"
                          className="text-sm font-medium "
                        >
                          Estimated Value
                        </Label>
                        <Input
                          id="estimatedValue"
                          type="number"
                          placeholder="35000000"
                          min="0"
                          step="0.01"
                          value={formData.estimatedValue}
                          onChange={(e) => updateFormData("estimatedValue", e.target.value)}
                          className="   placeholder:text-[#484f58] h-9"
                        />
                        <p className="text-xs ">
                          Approximate budget for this procurement
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 p-5  rounded-md border ">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="bidSecurityRequired"
                          checked={formData.bidSecurityRequired}
                          onCheckedChange={(checked) => updateFormData("bidSecurityRequired", checked)}
                          className=""
                        />
                        <Label
                          htmlFor="bidSecurityRequired"
                          className="text-sm font-medium  leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Bid Security Required
                        </Label>
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="bidSecurityAmount"
                          className="text-sm font-medium "
                        >
                          Bid Security Amount
                        </Label>
                        <Input
                          id="bidSecurityAmount"
                          type="number"
                          placeholder="500000"
                          min="0"
                          step="0.01"
                          value={formData.bidSecurityAmount}
                          onChange={(e) => updateFormData("bidSecurityAmount", e.target.value)}
                          className="  placeholder:text-[#484f58] h-9"
                        />
                        <p className="text-xs ">
                          Amount required as guarantee from bidders (typically
                          1-5% of estimated value)
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="paymentTerms"
                        className="text-sm font-medium "
                      >
                        Payment Terms
                      </Label>
                      <Textarea
                        id="paymentTerms"
                        placeholder="e.g., 30% advance payment, 70% upon delivery and acceptance"
                        rows={3}
                        value={formData.paymentTerms}
                        onChange={(e) => updateFormData("paymentTerms", e.target.value)}
                        className="resize-none    placeholder:text-[#484f58]"
                      />
                      <p className="text-xs ">
                        Specify payment schedule and conditions
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="fundingSource"
                        className="text-sm font-medium "
                      >
                        Funding Source
                      </Label>
                      <Select
                        value={formData.fundingSource}
                        onValueChange={(value) => updateFormData("fundingSource", value)}
                      >
                        <SelectTrigger
                          id="fundingSource"
                          className=" w-full  h-9"
                        >
                          <SelectValue placeholder="Select funding source" />
                        </SelectTrigger>
                        <SelectContent className="">
                          <SelectItem value="government" className="">
                            Government Budget
                          </SelectItem>
                          <SelectItem value="donor" className="">
                            Donor Funded
                          </SelectItem>
                          <SelectItem value="private" className="">
                            Private Sector
                          </SelectItem>
                          <SelectItem value="mixed" className="">
                            Mixed Funding
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs ">
                        Source of funds for this procurement
                      </p>
                    </div>
                  </div>
                )}

                {/* Step 4: Requirements */}
                {currentStep === 4 && (
                  <div className="space-y-6">
                    <div className="p-4  rounded-md border  flex items-start gap-2">
                      <Info className="h-4 w-4 text-[#58a6ff] mt-0.5 flex-shrink-0" />
                      <p className="text-sm ">
                        Clearly define requirements to ensure qualified bidders
                        can participate and meet expectations.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium ">
                        Eligibility Criteria
                      </Label>
                      <div className="space-y-2">
                        {formData.eligibilityCriteria.map((criteria, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Input
                              value={criteria}
                              onChange={(e) => {
                                const newCriteria = [...formData.eligibilityCriteria];
                                newCriteria[index] = e.target.value;
                                updateFormData("eligibilityCriteria", newCriteria);
                              }}
                              placeholder="e.g., Valid business license, tax clearance certificate"
                              className="flex-1 h-9"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                const newCriteria = formData.eligibilityCriteria.filter(
                                  (_, i) => i !== index
                                );
                                updateFormData("eligibilityCriteria", newCriteria);
                              }}
                              className="h-9 w-9"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            updateFormData("eligibilityCriteria", [
                              ...formData.eligibilityCriteria,
                              "",
                            ]);
                          }}
                          className="w-full h-9"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Criteria
                        </Button>
                      </div>
                      <p className="text-xs ">
                        List qualifications and requirements bidders must meet
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium ">
                        Required Documents
                      </Label>
                      <div className="space-y-2">
                        {formData.requiredDocuments.map((doc, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Input
                              value={doc}
                              onChange={(e) => {
                                const newDocs = [...formData.requiredDocuments];
                                newDocs[index] = e.target.value;
                                updateFormData("requiredDocuments", newDocs);
                              }}
                              placeholder="Document name"
                              className="flex-1 h-9"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                const newDocs = formData.requiredDocuments.filter(
                                  (_, i) => i !== index
                                );
                                updateFormData("requiredDocuments", newDocs);
                              }}
                              className="h-9 w-9"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            updateFormData("requiredDocuments", [
                              ...formData.requiredDocuments,
                              "",
                            ]);
                          }}
                          className="w-full h-9"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Document
                        </Button>
                      </div>
                      <p className="text-xs ">
                        Add all documents bidders must submit
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium ">
                        Technical Requirements
                      </Label>
                      <div className="space-y-2">
                        {formData.technicalRequirements.map((requirement, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Input
                              value={requirement}
                              onChange={(e) => {
                                const newRequirements = [...formData.technicalRequirements];
                                newRequirements[index] = e.target.value;
                                updateFormData("technicalRequirements", newRequirements);
                              }}
                              placeholder="e.g., Minimum 8GB RAM, 512GB SSD, Intel i5 processor"
                              className="flex-1 h-9"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                const newRequirements = formData.technicalRequirements.filter(
                                  (_, i) => i !== index
                                );
                                updateFormData("technicalRequirements", newRequirements);
                              }}
                              className="h-9 w-9"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            updateFormData("technicalRequirements", [
                              ...formData.technicalRequirements,
                              "",
                            ]);
                          }}
                          className="w-full h-9"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Requirement
                        </Button>
                      </div>
                      <p className="text-xs ">
                        Specify technical specifications and quality standards
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="submissionFormat"
                        className="text-sm font-medium "
                      >
                        Submission Format
                      </Label>
                      <Select
                        value={formData.submissionFormat}
                        onValueChange={(value) => updateFormData("submissionFormat", value)}
                      >
                        <SelectTrigger
                          id="submissionFormat"
                          className="w-full h-9"
                        >
                          <SelectValue placeholder="Select format" />
                        </SelectTrigger>
                        <SelectContent className="">
                          <SelectItem value="online" className="">
                            Online Submission Only
                          </SelectItem>
                          <SelectItem value="manual" className="">
                            Manual / Physical Submission
                          </SelectItem>
                          <SelectItem value="hybrid" className="">
                            Hybrid (Online & Physical)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs ">
                        How bidders should submit their proposals
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="submissionInstructions"
                        className="text-sm font-medium "
                      >
                        Submission Instructions
                      </Label>
                      <Textarea
                        id="submissionInstructions"
                        placeholder="e.g., Upload signed PDF documents through the Umucyo procurement portal..."
                        rows={3}
                        value={formData.submissionInstructions}
                        onChange={(e) => updateFormData("submissionInstructions", e.target.value)}
                        className="resize-none    placeholder:text-[#484f58]"
                      />
                      <p className="text-xs ">
                        Detailed instructions for submitting bids
                      </p>
                    </div>
                  </div>
                )}

                {/* Step 5: Status & Tracking */}
                {currentStep === 5 && (
                  <div className="space-y-6">
                    <div className="p-4  rounded-md border  flex items-start gap-2">
                      <Info className="h-4 w-4 text-[#58a6ff] mt-0.5 flex-shrink-0" />
                      <p className="text-sm ">
                        Internal tracking information helps manage workflow and
                        monitor tender progress.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label
                          htmlFor="status"
                          className="text-sm font-medium "
                        >
                          Status *
                        </Label>
                        <Select
                          value={formData.status}
                          onValueChange={(value) => updateFormData("status", value)}
                        >
                          <SelectTrigger id="status" className="  w-full h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="">
                            <SelectItem value="draft" className="">
                              Draft
                            </SelectItem>
                            <SelectItem value="submitted" className="">
                              Submitted
                            </SelectItem>
                            <SelectItem value="evaluation" className="">
                              Under Evaluation
                            </SelectItem>
                            <SelectItem value="awarded" className="">
                              Awarded
                            </SelectItem>
                            <SelectItem value="lost" className="">
                              Lost
                            </SelectItem>
                            <SelectItem value="archived" className="">
                              Archived
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs ">Current status of the tender</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="nextStep"
                        className="text-sm font-medium "
                      >
                        Next Step
                      </Label>
                      <Input
                        id="nextStep"
                        placeholder="e.g., Submit financial documents"
                        value={formData.nextStep}
                        onChange={(e) => updateFormData("nextStep", e.target.value)}
                        className="   placeholder:text-[#484f58] h-9"
                      />
                      <p className="text-xs ">What needs to be done next</p>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="assignedUser"
                        className="text-sm font-medium "
                      >
                        Assigned User / Department
                      </Label>
                      <Input
                        id="assignedUser"
                        placeholder="e.g., Procurement Team"
                        value={formData.assignedUser}
                        onChange={(e) => updateFormData("assignedUser", e.target.value)}
                        className="   placeholder:text-[#484f58] h-9"
                      />
                      <p className="text-xs ">
                        Who is responsible for this tender
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="internalNotes"
                        className="text-sm font-medium "
                      >
                        Internal Notes
                      </Label>
                      <Textarea
                        id="internalNotes"
                        placeholder="Add any internal comments, reminders, or observations..."
                        rows={4}
                        value={formData.internalNotes}
                        onChange={(e) => updateFormData("internalNotes", e.target.value)}
                        className="resize-none    placeholder:text-[#484f58]"
                      />
                      <p className="text-xs ">
                        Private notes for internal use only
                      </p>
                    </div>
                  </div>
                )}

                {/* Step 6: Communication & Contact */}
                {currentStep === 6 && (
                  <div className="space-y-6">
                    <div className="p-4  rounded-md border  flex items-start gap-2">
                      <Info className="h-4 w-4 text-[#58a6ff] mt-0.5 flex-shrink-0" />
                      <p className="text-sm ">
                        Provide accurate contact information so bidders can
                        reach you with questions or clarifications.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="contactPerson"
                        className="text-sm font-medium "
                      >
                        Contact Person
                      </Label>
                      <Input
                        id="contactPerson"
                        placeholder="e.g., Alice Niyonzima - Procurement Officer"
                        value={formData.contactPerson}
                        onChange={(e) => updateFormData("contactPerson", e.target.value)}
                        className="   placeholder:text-[#484f58] h-9"
                      />
                      <p className="text-xs ">
                        Name and title of the contact person
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label
                          htmlFor="contactEmail"
                          className="text-sm font-medium "
                        >
                          Contact Email *
                        </Label>
                        <Input
                          id="contactEmail"
                          type="email"
                          placeholder="procurement@reb.gov.rw"
                          required
                          value={formData.contactEmail}
                          onChange={(e) => updateFormData("contactEmail", e.target.value)}
                          className="   placeholder:text-[#484f58] h-9"
                        />
                        <p className="text-xs ">
                          Official email for tender inquiries
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="contactPhone"
                          className="text-sm font-medium "
                        >
                          Contact Phone
                        </Label>
                        <Input
                          id="contactPhone"
                          type="tel"
                          placeholder="+250 788 123 456"
                          value={formData.contactPhone}
                          onChange={(e) => updateFormData("contactPhone", e.target.value)}
                          className="   placeholder:text-[#484f58] h-9"
                        />
                        <p className="text-xs ">
                          Phone number for urgent matters
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="externalLinks"
                        className="text-sm font-medium "
                      >
                        External Links / URLs
                      </Label>
                      <Input
                        id="externalLinks"
                        type="url"
                        placeholder="https://www.umucyo.gov.rw/tender?id=1024"
                        value={formData.externalLinks}
                        onChange={(e) => updateFormData("externalLinks", e.target.value)}
                        className="   placeholder:text-[#484f58] h-9"
                      />
                      <p className="text-xs ">
                        Link to external tender portal or additional information
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:justify-between border-t mt-10 pt-6">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={prevStep}
                    disabled={isFirstStep || isSubmitting || isSavingDraft}
                    className="sm:w-auto"
                  >
                    Back
                  </Button>
                  <div className="flex flex-col sm:flex-row gap-3 sm:ml-auto">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleSaveDraft}
                      disabled={isSubmitting || isSavingDraft}
                      className="sm:w-auto"
                    >
                      {isSavingDraft ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save as Draft"
                      )}
                    </Button>
                    <Button
                      type="button"
                      onClick={handlePrimaryAction}
                      disabled={isSubmitting || isSavingDraft}
                      className="sm:w-auto"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : isLastStep ? (
                        "Submit"
                      ) : (
                        "Next"
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
