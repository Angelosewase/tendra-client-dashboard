"use client";

import type React from "react";
import { useState } from "react";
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
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Info, Check } from "lucide-react";

export  function TenderRegistrationForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [publishedDate, setPublishedDate] = useState<Date>();
  const [clarificationDeadline, setClarificationDeadline] = useState<Date>();
  const [submissionDeadline, setSubmissionDeadline] = useState<Date>();
  const [openingDate, setOpeningDate] = useState<Date>();
  const [evaluationDate, setEvaluationDate] = useState<Date>();
  const [awardDate, setAwardDate] = useState<Date>();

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

  const handleSaveDraft = () => {
    console.log("Save as draft clicked");
  };

  const handlePrimaryAction = () => {
    if (isLastStep) {
      console.log("Submit form");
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
                          <Select>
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
                          <Select defaultValue="rwanda">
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
                          <Select>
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
                        <Select>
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
                                !publishedDate && "text-[#484f58]",
                                publishedDate && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {publishedDate
                                ? format(publishedDate, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={publishedDate}
                              onSelect={setPublishedDate}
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
                                !clarificationDeadline && "text-[#484f58]",
                                clarificationDeadline && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {clarificationDeadline
                                ? format(clarificationDeadline, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={clarificationDeadline}
                              onSelect={setClarificationDeadline}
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
                                !submissionDeadline && "text-[#484f58]",
                                submissionDeadline && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {submissionDeadline
                                ? format(submissionDeadline, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={submissionDeadline}
                              onSelect={setSubmissionDeadline}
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
                                !openingDate && "text-[#484f58]",
                                openingDate && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {openingDate
                                ? format(openingDate, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={openingDate}
                              onSelect={setOpeningDate}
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
                                !evaluationDate && "text-[#484f58]",
                                evaluationDate && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {evaluationDate
                                ? format(evaluationDate, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={evaluationDate}
                              onSelect={setEvaluationDate}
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
                                !awardDate && "text-[#484f58]",
                                awardDate && ""
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {awardDate
                                ? format(awardDate, "PPP")
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 " align="start">
                            <Calendar
                              mode="single"
                              selected={awardDate}
                              onSelect={setAwardDate}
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
                        <Select defaultValue="rwf">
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
                          className="   placeholder:text-[#484f58] h-9"
                        />
                        <p className="text-xs ">
                          Approximate budget for this procurement
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 p-5  rounded-md border ">
                      <div className="flex items-center space-x-2">
                        <Checkbox id="bidSecurityRequired" className="" />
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
                      <Select>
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
                      <Label
                        htmlFor="eligibilityCriteria"
                        className="text-sm font-medium "
                      >
                        Eligibility Criteria
                      </Label>
                      <Textarea
                        id="eligibilityCriteria"
                        placeholder="e.g., Valid business license, tax clearance certificate, minimum 3 years experience in similar projects..."
                        rows={4}
                        className="resize-none    placeholder:text-[#484f58]"
                      />
                      <p className="text-xs ">
                        List qualifications and requirements bidders must meet
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium ">
                        Required Documents
                      </Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5  rounded-md border ">
                        <div className="flex items-center space-x-2">
                          <Checkbox id="doc1" className="" />
                          <Label
                            htmlFor="doc1"
                            className="text-sm font-normal "
                          >
                            Company Registration
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="doc2" className="" />
                          <Label
                            htmlFor="doc2"
                            className="text-sm font-normal "
                          >
                            Tax Clearance Certificate
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="doc3" className="" />
                          <Label
                            htmlFor="doc3"
                            className="text-sm font-normal "
                          >
                            Financial Statements
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="doc4" className="" />
                          <Label
                            htmlFor="doc4"
                            className="text-sm font-normal "
                          >
                            Project References
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="doc5" className="" />
                          <Label
                            htmlFor="doc5"
                            className="text-sm font-normal "
                          >
                            Technical Proposal
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="doc6" className="" />
                          <Label
                            htmlFor="doc6"
                            className="text-sm font-normal "
                          >
                            Bank Guarantee
                          </Label>
                        </div>
                      </div>
                      <p className="text-xs ">
                        Select all documents bidders must submit
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="technicalRequirements"
                        className="text-sm font-medium "
                      >
                        Technical Requirements
                      </Label>
                      <Textarea
                        id="technicalRequirements"
                        placeholder="e.g., Minimum specifications: 8GB RAM, 512GB SSD, Intel i5 processor, 3-year warranty..."
                        rows={4}
                        className="resize-none    placeholder:text-[#484f58]"
                      />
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
                      <Select>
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
                        <Select defaultValue="draft">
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
                      <div className="space-y-2">
                        <Label
                          htmlFor="progress"
                          className="text-sm font-medium "
                        >
                          Progress (%)
                        </Label>
                        <Input
                          id="progress"
                          type="number"
                          placeholder="60"
                          min="0"
                          max="100"
                          className="   placeholder:text-[#484f58] h-9"
                        />
                        <p className="text-xs ">
                          Completion percentage (0-100)
                        </p>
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
                    disabled={isFirstStep}
                    className="sm:w-auto"
                  >
                    Back
                  </Button>
                  <div className="flex flex-col sm:flex-row gap-3 sm:ml-auto">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleSaveDraft}
                      className="sm:w-auto"
                    >
                      Save as Draft
                    </Button>
                    <Button
                      type="button"
                      onClick={handlePrimaryAction}
                      className="sm:w-auto"
                    >
                      {isLastStep ? "Submit" : "Next"}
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
