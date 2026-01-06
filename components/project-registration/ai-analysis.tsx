"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, Loader2, FileText, Sparkles, CheckCircle2 } from "lucide-react";
import agentService, { TenderData } from "@/services/agent.service";
import { cn } from "@/lib/utils";
import { toast } from "react-toastify";

export function AIAnalysis() {
  const router = useRouter();
  const { user, token } = useAuthContext();
  const createTender = useAction(api.tenders.createTender);
  
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<TenderData | null>(null);
  const [formData, setFormData] = useState({
    tenderTitle: "",
    referenceCode: "",
    description: "",
    procuringEntity: "",
    submissionDeadline: "",
    estimatedValue: "",
    currency: "",
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setExtractedData(null);
    }
  };

  const handleExtract = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const response = await agentService.extractFromFile(file);
      setExtractedData(response.data);
      
      // Map extracted data to form
      const data = response.data;
      setFormData({
        tenderTitle: data.tenderTitle || "",
        referenceCode: data.tenderReferenceNumber || "",
        description: data.scopeOfWork || "",
        procuringEntity: data.procuringEntityName || "",
        submissionDeadline: data.deadlineForSubmission 
          ? new Date(data.deadlineForSubmission).toISOString().split('T')[0]
          : "",
        estimatedValue: typeof data.estimatedBudget === 'object' && data.estimatedBudget?.amount
          ? data.estimatedBudget.amount.toString()
          : "",
        currency: typeof data.estimatedBudget === 'object' && data.estimatedBudget?.currency
          ? data.estimatedBudget.currency.toLowerCase()
          : "",
      });
    } catch (err: any) {
      // console.log("AI extraction error:", err);
      setError(err.response?.data?.message || "Failed to extract tender data. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      setError("You must be logged in to save a tender");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      // Convert form data to Convex format
      const submissionDeadlineTimestamp = formData.submissionDeadline
        ? new Date(formData.submissionDeadline).getTime()
        : undefined;

      const estimatedValueNumber = formData.estimatedValue
        ? parseFloat(formData.estimatedValue)
        : undefined;

      // Map additional fields from extracted data
      const eligibilityCriteria = Array.isArray(extractedData?.eligibilityCriteria)
        ? extractedData.eligibilityCriteria
        : extractedData?.eligibilityCriteria
        ? [extractedData.eligibilityCriteria]
        : undefined;

      const technicalRequirements = Array.isArray(extractedData?.technicalSpecifications)
        ? extractedData.technicalSpecifications
        : extractedData?.technicalSpecifications
        ? [extractedData.technicalSpecifications]
        : undefined;

      const requiredDocuments = Array.isArray(extractedData?.requiredBidderDocumentation)
        ? extractedData.requiredBidderDocumentation.map((doc) => ({ name: doc, required: true }))
        : extractedData?.requiredBidderDocumentation
        ? [{ name: extractedData.requiredBidderDocumentation, required: true }]
        : undefined;

      const displayCode = await createTender({
        token: token || undefined,
        userId: user.id,
        tenderTitle: formData.tenderTitle || undefined,
        referenceCode: formData.referenceCode || undefined,
        description: formData.description || undefined,
        procuringEntity: formData.procuringEntity || undefined,
        submissionDeadline: submissionDeadlineTimestamp,
        currency: formData.currency || undefined,
        estimatedValue: estimatedValueNumber,
        eligibilityCriteria,
        technicalRequirements,
        requiredDocuments,
        status: "draft",
      });

      toast.success("Tender created successfully!");
      router.push(`/projects/${displayCode}`);
    } catch (err: any) {
      const errorMessage = err.message || "Failed to save tender. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold mb-2">AI-Assisted Tender Registration</h1>
          <p className="text-sm text-muted-foreground">
            Upload a tender document and let AI extract all the information automatically
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Upload Document
            </CardTitle>
            <CardDescription>
              Upload a PDF or text file containing the tender document
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div
                className={cn(
                  "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                  file ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                )}
              >
                <input
                  type="file"
                  id="file-upload"
                  accept=".pdf,.txt"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center gap-4"
                >
                  <div className="rounded-full bg-primary/10 p-4">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {file ? file.name : "Click to upload or drag and drop"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      PDF or TXT files only
                    </p>
                  </div>
                </label>
              </div>

              {file && (
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm flex-1">{file.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFile(null)}
                  >
                    Remove
                  </Button>
                </div>
              )}

              {error && (
                <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg">
                  {error}
                </div>
              )}

              <Button
                className="w-full"
                disabled={!file || isUploading}
                onClick={handleExtract}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Extract Tender Information
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {extractedData && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                Review & Edit Extracted Information
              </CardTitle>
              <CardDescription>
                Review the extracted data and make any necessary edits before saving
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="tenderTitle">Tender Title</Label>
                    <Input
                      id="tenderTitle"
                      value={formData.tenderTitle}
                      onChange={(e) => setFormData({ ...formData, tenderTitle: e.target.value })}
                      placeholder="Enter tender title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="referenceCode">Reference Code</Label>
                    <Input
                      id="referenceCode"
                      value={formData.referenceCode}
                      onChange={(e) => setFormData({ ...formData, referenceCode: e.target.value })}
                      placeholder="Enter reference code"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="procuringEntity">Procuring Entity</Label>
                  <Input
                    id="procuringEntity"
                    value={formData.procuringEntity}
                    onChange={(e) => setFormData({ ...formData, procuringEntity: e.target.value })}
                    placeholder="Enter procuring entity name"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description / Scope of Work</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter description or scope of work"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="submissionDeadline">Submission Deadline</Label>
                    <Input
                      id="submissionDeadline"
                      type="date"
                      value={formData.submissionDeadline}
                      onChange={(e) => setFormData({ ...formData, submissionDeadline: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="estimatedValue">Estimated Value</Label>
                    <Input
                      id="estimatedValue"
                      type="number"
                      value={formData.estimatedValue}
                      onChange={(e) => setFormData({ ...formData, estimatedValue: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <Input
                      id="currency"
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                      placeholder="USD, RWF, etc."
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setExtractedData(null);
                      setFile(null);
                      setFormData({
                        tenderTitle: "",
                        referenceCode: "",
                        description: "",
                        procuringEntity: "",
                        submissionDeadline: "",
                        estimatedValue: "",
                        currency: "",
                      });
                    }}
                    className="flex-1"
                  >
                    Start Over
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={isSaving || !user}
                    className="flex-1"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Confirm & Save Tender
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
