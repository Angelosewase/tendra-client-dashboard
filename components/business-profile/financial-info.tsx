"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { AlertCircle, BarChart3, Check, CreditCard, Edit } from "lucide-react";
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
import { InfoRow } from "./company-info";
import { useState } from "react";
import { Alert, AlertDescription } from "../ui/alert";
import {
  useCompanyProfile,
  useUpdateCompanyInfo,
  useCreateCompany,
} from "@/hooks/use-company-info";
import { Select } from "../ui/select";
import { SelectTrigger } from "../ui/select";
import { SelectValue } from "../ui/select";
import { SelectContent } from "../ui/select";
import { SelectItem } from "../ui/select";
import { Textarea } from "../ui/textarea";

const turnoverLabels = {
  "0-100k": "$0 - $100,000",
  "100k-500k": "$100,000 - $500,000",
  "500k-1m": "$500,000 - $1M",
  "1m-5m": "$1M - $5M",
  "5m+": "$5M+",
};

export default function FinancialInfo() {
  const [editDialogOpen, setEditDialogOpen] = useState<string | null>(null);
  const [tempData, setTempData] = useState<{
    bankName?: string;
    accountName?: string;
    accountNumber?: string;
    branch?: string;
    swiftCode?: string;
    annualTurnover?: string;
    yearsInOperation?: string;
    mainClients?: string;
    coreCompetencies?: string;
  }>({});
  const { data: companyData } = useCompanyProfile();
  const updateMutation = useUpdateCompanyInfo();
  const createMutation = useCreateCompany();

  const openEditDialog = (section: "banking" | "capacity") => {
    if (section === "banking") {
      setTempData({
        bankName: (companyData as any)?.bankingInfo?.bankName || "",
        accountName: (companyData as any)?.bankingInfo?.accountName || "",
        accountNumber: (companyData as any)?.bankingInfo?.accountNumber || "",
        branch: (companyData as any)?.bankingInfo?.branch || "",
        swiftCode: (companyData as any)?.bankingInfo?.swiftCode || "",
      });
    } else if (section === "capacity") {
      const yearsInOp = (companyData as any)?.yearsInOperation;
      setTempData({
        annualTurnover: (companyData as any)?.annualTurnover || "",
        yearsInOperation: yearsInOp ? String(yearsInOp) : "",
        mainClients: (companyData as any)?.mainClients || "",
        coreCompetencies: (companyData as any)?.coreCompetencies || "",
      });
    }
    setEditDialogOpen(section);
  };

  const handleCancel = () => {
    setTempData({});
    setEditDialogOpen(null);
  };

  const handleSaveBanking = () => {
    if (!companyData?._id) {
      createMutation.mutate({
        bankingInfo: { ...tempData },
      });
    } else {
      updateMutation.mutate({
        id: companyData._id,
        data: { bankingInfo: { ...tempData } },
      });
    }
    setEditDialogOpen(null);
  };

  const handleSaveCapacity = () => {
    if (!companyData?._id) {
      createMutation.mutate({
        annualTurnover: tempData.annualTurnover,
        yearsInOperation: tempData.yearsInOperation,
        mainClients: tempData.mainClients,
        coreCompetencies: tempData.coreCompetencies,
      });
    } else {
      updateMutation.mutate({
        id: companyData._id,
        data: {
          annualTurnover: tempData.annualTurnover,
          yearsInOperation: tempData.yearsInOperation,
          mainClients: tempData.mainClients,
          coreCompetencies: tempData.coreCompetencies,
        },
      });
    }
    setEditDialogOpen(null);
  };
  return (
    <>
    <Card className="bg-transparent  border-0">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 pb-4">
        <div className="flex items-center space-x-2">
          <CreditCard className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <div>
            <CardTitle className="text-lg sm:text-xl">
              Banking Information
            </CardTitle>
            <CardDescription className="text-sm">
              Financial account details
            </CardDescription>
          </div>
        </div>
        <Dialog
          open={editDialogOpen === "banking"}
          onOpenChange={(open) => !open && handleCancel()}
        >
          <DialogTrigger asChild>
            <Button
              onClick={() => openEditDialog("banking")}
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
              <DialogTitle>Edit Banking Information</DialogTitle>
              <DialogDescription>
                Update your company's financial account details
              </DialogDescription>
            </DialogHeader>
            <Alert className="my-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs sm:text-sm">
                Banking information is securely stored and used only for payment
                processing.
              </AlertDescription>
            </Alert>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-bankName">Bank Name</Label>
                <Input
                  id="edit-bankName"
                  value={tempData.bankName || ""}
                  onChange={(e) =>
                    setTempData({ ...tempData, bankName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-accountName">Account Name</Label>
                <Input
                  id="edit-accountName"
                  value={tempData.accountName || ""}
                  onChange={(e) =>
                    setTempData({ ...tempData, accountName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-accountNumber">Account Number</Label>
                <Input
                  id="edit-accountNumber"
                  value={tempData.accountNumber || ""}
                  onChange={(e) =>
                    setTempData({
                      ...tempData,
                      accountNumber: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-branch">Branch</Label>
                <Input
                  id="edit-branch"
                  value={tempData.branch || ""}
                  onChange={(e) =>
                    setTempData({ ...tempData, branch: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="edit-swiftCode">SWIFT/BIC Code</Label>
                <Input
                  id="edit-swiftCode"
                  value={tempData.swiftCode || ""}
                  onChange={(e) =>
                    setTempData({ ...tempData, swiftCode: e.target.value })
                  }
                />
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
                onClick={handleSaveBanking}
                disabled={updateMutation.isPending || createMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
              >
                <Check className="w-4 h-4 mr-2" />
                {updateMutation.isPending || createMutation.isPending
                  ? "Saving..."
                  : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <InfoRow
            label="Bank Name"
            value={(companyData as any)?.bankingInfo?.bankName || ""}
          />
          <InfoRow
            label="Account Name"
            value={(companyData as any)?.bankingInfo?.accountName || ""}
          />
          <InfoRow
            label="Account Number"
            value={`****${
              (companyData as any)?.bankingInfo?.accountNumber?.slice(-4) || ""
            }`}
          />
          <InfoRow
            label="Branch"
            value={(companyData as any)?.bankingInfo?.branch || ""}
          />
          <InfoRow
            label="SWIFT Code"
            value={(companyData as any)?.bankingInfo?.swiftCode || ""}
            className="sm:col-span-2"
          />
        </dl>
      </CardContent>
    </Card>
    <Card className="bg-transparent  border-0">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 pb-4">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <div>
              <CardTitle className="text-lg sm:text-xl">
                Business Capacity Snapshot
              </CardTitle>
              <CardDescription className="text-sm">
                Company size, maturity, and capabilities
              </CardDescription>
            </div>
          </div>
          <Dialog
            open={editDialogOpen === "capacity"}
            onOpenChange={(open) => !open && handleCancel()}
          >
            <DialogTrigger asChild>
              <Button
                onClick={() => openEditDialog("capacity")}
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
                <DialogTitle>Edit Business Capacity</DialogTitle>
                <DialogDescription>
                  Update your company's size and capabilities information
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-annualTurnover">Annual Turnover</Label>
                  <Select
                    value={tempData.annualTurnover}
                    onValueChange={(value) =>
                      setTempData({ ...tempData, annualTurnover: value })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-100k">$0 - $100,000</SelectItem>
                      <SelectItem value="100k-500k">
                        $100,000 - $500,000
                      </SelectItem>
                      <SelectItem value="500k-1m">$500,000 - $1M</SelectItem>
                      <SelectItem value="1m-5m">$1M - $5M</SelectItem>
                      <SelectItem value="5m+">$5M+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-yearsInOperation">
                    Years in Operation
                  </Label>
                  <Input
                    id="edit-yearsInOperation"
                    type="number"
                    value={tempData.yearsInOperation || ""}
                    onChange={(e) =>
                      setTempData({
                        ...tempData,
                        yearsInOperation: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="edit-mainClients">Main Clients</Label>
                  <Textarea
                    id="edit-mainClients"
                    rows={3}
                    value={tempData.mainClients || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, mainClients: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="edit-coreCompetencies">
                    Core Competencies
                  </Label>
                  <Textarea
                    id="edit-coreCompetencies"
                    rows={4}
                    value={tempData.coreCompetencies || ""}
                    onChange={(e) =>
                      setTempData({
                        ...tempData,
                        coreCompetencies: e.target.value,
                      })
                    }
                  />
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
                  onClick={handleSaveCapacity}
                  disabled={updateMutation.isPending || createMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                >
                  <Check className="w-4 h-4 mr-2" />
                  {updateMutation.isPending || createMutation.isPending
                    ? "Saving..."
                    : "Save Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <InfoRow
              label="Annual Turnover"
              value={
                (companyData as any)?.annualTurnover
                  ? turnoverLabels[
                      (companyData as any).annualTurnover as keyof typeof turnoverLabels
                    ] || (companyData as any).annualTurnover
                  : ""
              }
            />
            <InfoRow
              label="Years in Operation"
              value={
                (companyData as any)?.yearsInOperation
                  ? `${(companyData as any).yearsInOperation} years`
                  : ""
              }
            />
            <InfoRow
              label="Main Clients"
              value={(companyData as any)?.mainClients || ""}
              className="sm:col-span-2"
            />
            <InfoRow
              label="Core Competencies"
              value={(companyData as any)?.coreCompetencies || ""}
              className="sm:col-span-2"
            />
          </dl>
        </CardContent>
      </Card>
    </>

  );
}
