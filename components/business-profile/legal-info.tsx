"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Edit, FileText, Upload } from "lucide-react";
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
import { useState } from "react";
import {
  useCompanyProfile,
  useCreateCompany,
  useUpdateCompanyInfo,
} from "@/hooks/use-company-info";
import { InfoRow } from "./company-info";

export default function LegalInfo() {
    
  const { data: companyData } = useCompanyProfile();
  const { mutate: updateCompanyInfo, isPending: updateMutationPending } =
    useUpdateCompanyInfo();
  const { mutate: createCompany, isPending: createMutationPending } =
    useCreateCompany();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [tempData, setTempData] = useState({
    taxIdentificationNumber: "",
    businessLicenseNumber: "",
    businessLicenseExpiry: "",
  });
  const handleCancel = () => {
    setEditDialogOpen(false);
  };
  const handleSave = () => {
    console.log(tempData);
    updateCompanyInfo({ id: companyData?._id || "", data: tempData });
  };

  return (
    <Card className="bg-transparent  border-0">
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
              onClick={() => setEditDialogOpen(true)}
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Registration & Licensing</DialogTitle>
              <DialogDescription>
                Update legal documentation and compliance information
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-taxId">
                    Tax Identification Number *
                  </Label>
                  <Input
                    id="edit-taxId"
                    value={tempData.taxIdentificationNumber || ""}
                    onChange={(e) =>
                      setTempData({
                        ...tempData,
                        taxIdentificationNumber: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-businessLicense">
                    Business License Number *
                  </Label>
                  <Input
                    id="edit-businessLicense"
                    value={tempData.businessLicenseNumber || ""}
                    onChange={(e) =>
                      setTempData({
                        ...tempData,
                        businessLicenseNumber: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-licenseExpiry">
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
              <div className="space-y-4">
                <Label className="text-base">Document Uploads</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">
                        Certificate of Incorporation
                      </span>
                      <Badge variant="outline" className="text-xs">
                        Required
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm" className="w-full">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload PDF
                    </Button>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">
                        Tax Compliance Certificate
                      </span>
                      <Badge variant="outline" className="text-xs">
                        Required
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm" className="w-full">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload PDF
                    </Button>
                  </Card>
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
                disabled={updateMutationPending || createMutationPending}
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
              >
                <Check className="w-4 h-4 mr-2" />
                {updateMutationPending || createMutationPending
                  ? "Saving..."
                  : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="space-y-6">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <InfoRow
            label="Tax Identification Number"
            value={companyData?.taxIdentificationNumber || ""}
          />
          <InfoRow
            label="Business License Number"
            value={companyData?.businessLicenseNumber || ""}
          />
          <InfoRow
            label="License Expiry Date"
            value={new Date(
              companyData?.businessLicenseExpiry || ""
            ).toLocaleDateString()}
          />
        </dl>

        <div>
          <h4 className="text-sm font-medium text-gray-500 mb-3">Documents</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium">
                  Certificate of Incorporation
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-blue-600 text-xs"
              >
                View
              </Button>
            </div>
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium">
                  Tax Compliance Certificate
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-blue-600 text-xs"
              >
                View
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
