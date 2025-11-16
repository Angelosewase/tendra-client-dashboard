"use client";

import { TenderTabProps } from "./types";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  SubmissionMethodSelector,
  type SubmissionMethod,
} from "@/components/tender-submission/submission-method-selector";
import { InstructionsBlock } from "@/components/tender-submission/instructions-block";
import {
  DocumentChecklist,
  type Document,
} from "@/components/tender-submission/document-checklist";
import { ValidationChecklist } from "@/components/tender-submission/validation-checklist";
import { ProofUpload } from "@/components/tender-submission/proof-of-upload";
import { SubmissionDetailsForm } from "@/components/tender-submission/submission-details-form";
import { DeadlineCountdown } from "@/components/tender-submission/deadline-countdown";
import { ContactBlock } from "@/components/tender-submission/contact-block";
import { FileText, Send, Lock } from "lucide-react";
import { toast } from "react-toastify";

export default function TenderSubmissionTab({ tender }: TenderTabProps) {
  const [submissionMethod, setSubmissionMethod] =
    useState<SubmissionMethod>("online");
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Demo deadline: 3 days from now
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 3);
  deadline.setHours(17, 0, 0, 0);

  const [documents, setDocuments] = useState<Document[]>([
    {
      id: "1",
      name: "Company Registration Certificate",
      required: true,
      completed: false,
      lastUpdated: "2024-01-15",
    },
    {
      id: "2",
      name: "Tax Compliance Certificate",
      required: true,
      completed: false,
    },
    {
      id: "3",
      name: "Technical Proposal Document",
      required: true,
      completed: false,
    },
    {
      id: "4",
      name: "Financial Proposal & Budget",
      required: true,
      completed: false,
    },
    {
      id: "5",
      name: "Company Profile & Experience",
      required: true,
      completed: false,
    },
    {
      id: "6",
      name: "Bank Reference Letter",
      required: false,
      completed: false,
    },
    {
      id: "7",
      name: "Insurance Certificate",
      required: false,
      completed: false,
    },
    {
      id: "8",
      name: "Quality Certifications (ISO, etc.)",
      required: false,
      completed: false,
    },
  ]);

  const toggleDocument = (id: string) => {
    if (isSubmitted) {
      toast.error("Cannot modify documents after submission");
      return;
    }
    setDocuments(
      documents.map((doc) =>
        doc.id === id
          ? {
              ...doc,
              completed: !doc.completed,
              lastUpdated: new Date().toLocaleDateString(),
            }
          : doc
      )
    );
  };

  const handleSubmit = () => {
    const requiredDocs = documents.filter((doc) => doc.required);
    const allRequiredCompleted = requiredDocs.every((doc) => doc.completed);

    if (!allRequiredCompleted) {
      toast.error("Please complete all required documents before submitting");
      return;
    }

    if (new Date() >= deadline) {
      toast.error("Deadline has passed - submission no longer accepted");
      return;
    }

    // Simulate submission
    setIsSubmitted(true);
    toast.success(
      "Tender submission locked successfully! Download your submission summary."
    );
  };

  return (
    <div className="min-h-screen bg-background">


      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          {/* Left Column - Main Workflow */}
          <div className="lg:col-span-2 space-y-4">
            {/* Deadline at top for visibility */}
            <DeadlineCountdown deadline={deadline} />

            {/* Submission Method */}
            <SubmissionMethodSelector
              value={submissionMethod}
              onChange={setSubmissionMethod}
            />

            {/* Instructions */}
            <InstructionsBlock method={submissionMethod} />

            {/* Document Checklist */}
            <DocumentChecklist
              documents={documents}
              onToggle={toggleDocument}
            />

            {/* Validation */}
            <ValidationChecklist documents={documents} deadline={deadline} />

            {/* Proof Upload */}
            <ProofUpload submissionMethod={submissionMethod} />

            {/* Submission Details Form */}
            <SubmissionDetailsForm submissionMethod={submissionMethod} />

            {/* Submit Button */}
            <div className="">
              <Button
                onClick={handleSubmit}
                disabled={isSubmitted}
                size="lg"
                className="w-full h-12 text-lg font-semibold "
              >
                {isSubmitted ? (
                  <>
                    <Lock className="w-5 h-5 mr-2" />
                    Submission Locked
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Lock & Submit Tender
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Right Column - Sidebar Info */}
          <div className="lg:sticky lg:top-24 space-y-6 lg:self-start">
            <ContactBlock />

            {/* Quick Tips */}
            <div>
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="font-semibold mb-3 text-foreground">
                  Quick Tips
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Complete all required documents first</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>
                      Upload submission proof immediately after submitting
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Save your reference numbers</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Submit at least 2 hours before deadline</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Once submitted, edits are locked</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
