"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Edit, FileText, Upload, File, Plus, Trash2, X } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";
import { DatePicker } from "../ui/date-picker";
import { format, parseISO } from "date-fns";
import { useState, useEffect } from "react";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
import { InfoRow } from "./company-info";
import { Alert, AlertDescription } from "../ui/alert";
import { RefreshCcw } from "lucide-react";

export default function LegalInfo() {
  const { token, user } = useAuthContext();
  const getProfile = useAction(api.business.getProfile);
  const updateBusiness = useAction(api.business.updateBusiness);
  const createBusiness = useAction(api.business.createBusiness);

  const [companyData, setCompanyData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Load profile
  useEffect(() => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    getProfile({ userId: user.id })
      .then((result) => {
        setCompanyData(result);
        setError(null);
      })
      .catch((err) => {
        console.error("Failed to load company data:", err);
        setError(err);
        setCompanyData(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [user?.id, getProfile]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDocumentDialogOpen, setAddDocumentDialogOpen] = useState(false);
  const [tempData, setTempData] = useState({
    taxIdentificationNumber: "",
    businessLicenseNumber: "",
    businessLicenseExpiry: "",
  });
  const [documents, setDocuments] = useState<Array<{
    id: string;
    name: string;
    type: string;
    file: File | null;
    uploadDate?: string;
  }>>([]);
  const [newDocument, setNewDocument] = useState({
    name: "",
    type: "",
    file: null as File | null,
  });
  
  const openEditDialog = () => {
    setTempData({
      taxIdentificationNumber: companyData?.taxIdentificationNumber || "",
      businessLicenseNumber: companyData?.businessLicenseNumber || "",
      businessLicenseExpiry: companyData?.businessLicenseExpiry || "",
    });
    setEditDialogOpen(true);
  };
  
  const handleCancel = () => {
    setEditDialogOpen(false);
  };
  
  const handleSave = async () => {
    if (!user?.id) {
      toast.error("Authentication required");
      return;
    }

    if (!companyData?._id) {
      toast.error("Company profile not found");
      return;
    }

    setIsUpdating(true);
    try {
      // Filter out system fields
      const updateData: any = { ...tempData };
      delete updateData._id;
      delete updateData.id;
      delete updateData._creationTime;
      delete updateData.userId;
      
      await updateBusiness({
        id: companyData._id as Id<"businesses">,
        userId: user.id,
        ...updateData,
      });
      toast.success("Legal information updated successfully");
      // Reload profile
      const result = await getProfile({ userId: user.id });
      setCompanyData(result);
      setEditDialogOpen(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to update legal information");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddDocument = () => {
    if (newDocument.name && newDocument.file) {
      const document = {
        id: Date.now().toString(),
        name: newDocument.name,
        type: newDocument.type || "Other",
        file: newDocument.file,
        uploadDate: new Date().toISOString(),
      };
      setDocuments([...documents, document]);
      setNewDocument({ name: "", type: "", file: null });
      setAddDocumentDialogOpen(false);
      // TODO: Upload file to server here
      console.log("Adding document:", document);
    }
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(documents.filter((doc) => doc.id !== id));
    // TODO: Delete file from server here
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, documentType?: string) => {
    const file = e.target.files?.[0];
    if (file) {
      if (documentType) {
        // Handle specific document types (Certificate of Incorporation, Tax Compliance)
        console.log(`Uploading ${documentType}:`, file.name);
        // TODO: Upload to server
      } else {
        // Handle additional documents
        setNewDocument({ ...newDocument, file });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading legal information...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load legal information. Please try again.{" "}
            {error.message}
            <Button onClick={() => window.location.reload()} className="mt-2">
              <RefreshCcw className="w-4 h-4 mr-2" />
              Reload
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <Card className="bg-transparent  border-0 shadow-none">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 pb-4">
        <div className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <div>
            <CardTitle className="text-lg sm:text-xl">
              Registration & Licensing
            </CardTitle>
            <CardDescription className="text-sm">
              Legal documentation and compliance
            </CardDescription>
          </div>
        </div>
        <Dialog
          open={editDialogOpen}
          onOpenChange={(open) => !open && handleCancel()}
        >
          <DialogTrigger asChild>
            <Button
              onClick={openEditDialog}
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">Edit Registration & Licensing</DialogTitle>
              <DialogDescription className="text-base">
                Update legal documentation and compliance information
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="edit-taxId" className="text-sm font-medium">
                    Tax Identification Number *
                  </Label>
                  <Input
                    id="edit-taxId"
                    placeholder="Enter tax identification number"
                    value={tempData.taxIdentificationNumber || ""}
                    onChange={(e) =>
                      setTempData({
                        ...tempData,
                        taxIdentificationNumber: e.target.value,
                      })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-businessLicense" className="text-sm font-medium">
                    Business License Number *
                  </Label>
                  <Input
                    id="edit-businessLicense"
                    placeholder="Enter business license number"
                    value={tempData.businessLicenseNumber || ""}
                    onChange={(e) =>
                      setTempData({
                        ...tempData,
                        businessLicenseNumber: e.target.value,
                      })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-licenseExpiry" className="text-sm font-medium">
                    License Expiry Date *
                  </Label>
                  <DatePicker
                    value={
                      tempData.businessLicenseExpiry
                        ? typeof tempData.businessLicenseExpiry === "string"
                          ? parseISO(tempData.businessLicenseExpiry)
                          : tempData.businessLicenseExpiry
                        : undefined
                    }
                    onChange={(date) =>
                      setTempData({
                        ...tempData,
                        businessLicenseExpiry: date
                          ? format(date, "yyyy-MM-dd")
                          : "",
                      })
                    }
                    placeholder="Select license expiry date"
                  />
                </div>
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button
                onClick={handleCancel}
                variant="outline"
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isUpdating}
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
              >
                <Check className="w-4 h-4 mr-2" />
                {isUpdating
                  ? "Saving..."
                  : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="space-y-6">
        {(companyData?.taxIdentificationNumber || 
          companyData?.businessLicenseNumber || 
          companyData?.businessLicenseExpiry) ? (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InfoRow
              label="Tax Identification Number"
              value={companyData?.taxIdentificationNumber}
            />
            <InfoRow
              label="Business License Number"
              value={companyData?.businessLicenseNumber}
            />
            <InfoRow
              label="License Expiry Date"
              value={companyData?.businessLicenseExpiry ? new Date(
                companyData.businessLicenseExpiry
              ).toLocaleDateString() : undefined}
            />
          </dl>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h4 className="text-sm font-semibold mb-2">No Legal Information</h4>
            <p className="text-sm text-muted-foreground max-w-sm">
              Add your tax identification number and business license details to complete your company profile.
            </p>
          </div>
        )}

        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-4">Documents</h4>
          <div className="space-y-3">
            {/* Certificate of Incorporation */}
            <div className="p-4 bg-muted/30 border rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30 flex-shrink-0">
                    <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-foreground">
                        Certificate of Incorporation
                      </span>
                      <Badge variant="outline" className="text-xs">
                        Required
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">
                      Upload your company's certificate of incorporation document
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        id="incorporation-upload"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => handleFileChange(e, "Certificate of Incorporation")}
                      />
                      <label htmlFor="incorporation-upload" className="cursor-pointer">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="pointer-events-none"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Upload Document
                        </Button>
                      </label>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:text-primary/80"
                      >
                        <File className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tax Compliance Certificate */}
            <div className="p-4 bg-muted/30 border rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30 flex-shrink-0">
                    <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-foreground">
                        Tax Compliance Certificate
                      </span>
                      <Badge variant="outline" className="text-xs">
                        Required
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">
                      Upload your tax compliance certificate document
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        id="tax-compliance-upload"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => handleFileChange(e, "Tax Compliance Certificate")}
                      />
                      <label htmlFor="tax-compliance-upload" className="cursor-pointer">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="pointer-events-none"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Upload Document
                        </Button>
                      </label>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:text-primary/80"
                      >
                        <File className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Company Documents */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-medium text-muted-foreground">
                  Additional Company Documents
                </h4>
                <Dialog
                  open={addDocumentDialogOpen}
                  onOpenChange={setAddDocumentDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAddDocumentDialogOpen(true)}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Document
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-xl">Add Company Document</DialogTitle>
                      <DialogDescription>
                        Upload an additional company document
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="document-name" className="text-sm font-medium">
                          Document Name *
                        </Label>
                        <Input
                          id="document-name"
                          placeholder="e.g., Business Registration Certificate"
                          value={newDocument.name}
                          onChange={(e) =>
                            setNewDocument({ ...newDocument, name: e.target.value })
                          }
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="document-type" className="text-sm font-medium">
                          Document Type
                        </Label>
                        <Input
                          id="document-type"
                          placeholder="e.g., Registration, License, Certificate"
                          value={newDocument.type}
                          onChange={(e) =>
                            setNewDocument({ ...newDocument, type: e.target.value })
                          }
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="document-file" className="text-sm font-medium">
                          Document File *
                        </Label>
                        <input
                          type="file"
                          id="document-file"
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => handleFileChange(e)}
                        />
                        <label htmlFor="document-file" className="cursor-pointer">
                          <div className="flex items-center gap-2 p-4 border-2 border-dashed rounded-lg hover:bg-muted/50 transition-colors">
                            <Upload className="w-5 h-5 text-muted-foreground" />
                            <div className="flex-1">
                              {newDocument.file ? (
                                <p className="text-sm font-medium text-foreground">
                                  {newDocument.file.name}
                                </p>
                              ) : (
                                <p className="text-sm text-muted-foreground">
                                  Click to upload or drag and drop
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground mt-1">
                                PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                              </p>
                            </div>
                            {newDocument.file && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.preventDefault();
                                  setNewDocument({ ...newDocument, file: null });
                                }}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </label>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setAddDocumentDialogOpen(false);
                          setNewDocument({ name: "", type: "", file: null });
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleAddDocument}
                        disabled={!newDocument.name || !newDocument.file}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        Add Document
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              {documents.length > 0 ? (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-4 bg-muted/30 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start space-x-3 flex-1">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30 flex-shrink-0">
                            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-semibold text-foreground">
                                {doc.name}
                              </span>
                              {doc.type && (
                                <Badge variant="secondary" className="text-xs">
                                  {doc.type}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {doc.file?.name || "Document"}
                              {doc.uploadDate && (
                                <> • Uploaded {new Date(doc.uploadDate).toLocaleDateString()}</>
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:text-primary/80"
                            onClick={() => {
                              // TODO: Open document viewer
                              if (doc.file) {
                                const url = URL.createObjectURL(doc.file);
                                window.open(url, "_blank");
                              }
                            }}
                          >
                            <File className="w-4 h-4 mr-2" />
                            View
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive/80"
                            onClick={() => handleDeleteDocument(doc.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 border-2 border-dashed rounded-lg text-center">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-2">
                    No additional documents uploaded
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Click "Add Document" to upload company documents
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
