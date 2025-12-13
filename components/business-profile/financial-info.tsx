"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { AlertCircle, BarChart3, Check, CreditCard, Edit, RefreshCcw } from "lucide-react";
import {
  CreditCard as CreditCardComponent,
  CreditCardFlipper,
  CreditCardFront,
  CreditCardBack,
  CreditCardNumber,
  CreditCardName,
  CreditCardChip,
  CreditCardMagStripe,
  CreditCardServiceProvider,
} from "@/components/kibo-ui/credit-card";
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
import { useState, useEffect } from "react";
import { Alert, AlertDescription } from "../ui/alert";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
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

  const handleSaveBanking = async () => {
    if (!user?.id) {
      toast.error("Authentication required");
      return;
    }

    setIsUpdating(true);
    try {
      if (!companyData?._id) {
        await createBusiness({
          userId: user.id,
          bankingInfo: { ...tempData },
        });
        toast.success("Banking information created successfully");
      } else {
        await updateBusiness({
          id: companyData._id as Id<"businesses">,
          userId: user.id,
          bankingInfo: { ...tempData },
        });
        toast.success("Banking information updated successfully");
      }
      // Reload profile
      const result = await getProfile({ userId: user.id });
      setCompanyData(result);
      setEditDialogOpen(null);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save banking information");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveCapacity = async () => {
    if (!user?.id) {
      toast.error("Authentication required");
      return;
    }

    setIsUpdating(true);
    try {
      if (!companyData?._id) {
        await createBusiness({
          userId: user.id,
          annualTurnover: tempData.annualTurnover,
          yearsInOperation: tempData.yearsInOperation,
          mainClients: tempData.mainClients,
          coreCompetencies: tempData.coreCompetencies,
        });
        toast.success("Financial capacity information created successfully");
      } else {
        await updateBusiness({
          id: companyData._id as Id<"businesses">,
          userId: user.id,
          annualTurnover: tempData.annualTurnover,
          yearsInOperation: tempData.yearsInOperation,
          mainClients: tempData.mainClients,
          coreCompetencies: tempData.coreCompetencies,
        });
        toast.success("Financial capacity information updated successfully");
      }
      // Reload profile
      const result = await getProfile({ userId: user.id });
      setCompanyData(result);
      setEditDialogOpen(null);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save financial capacity information");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading financial information...</p>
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
            Failed to load financial information. Please try again.{" "}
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
    <>
    <Card className="bg-transparent  border-0 shadow-none">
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
          <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">Edit Banking Information</DialogTitle>
              <DialogDescription className="text-base">
                Update your company's financial account details
              </DialogDescription>
            </DialogHeader>
            <Alert className="my-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                Banking information is securely stored and used only for payment
                processing.
              </AlertDescription>
            </Alert>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6">
              <div className="space-y-2">
                <Label htmlFor="edit-bankName" className="text-sm font-medium">
                  Bank Name
                </Label>
                <Input
                  id="edit-bankName"
                  placeholder="Enter bank name"
                  value={tempData.bankName || ""}
                  onChange={(e) =>
                    setTempData({ ...tempData, bankName: e.target.value })
                  }
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-accountName" className="text-sm font-medium">
                  Account Name
                </Label>
                <Input
                  id="edit-accountName"
                  placeholder="Enter account holder name"
                  value={tempData.accountName || ""}
                  onChange={(e) =>
                    setTempData({ ...tempData, accountName: e.target.value })
                  }
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-accountNumber" className="text-sm font-medium">
                  Account Number
                </Label>
                <Input
                  id="edit-accountNumber"
                  placeholder="Enter account number"
                  value={tempData.accountNumber || ""}
                  onChange={(e) =>
                    setTempData({
                      ...tempData,
                      accountNumber: e.target.value,
                    })
                  }
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-branch" className="text-sm font-medium">
                  Branch
                </Label>
                <Input
                  id="edit-branch"
                  placeholder="Enter branch name or location"
                  value={tempData.branch || ""}
                  onChange={(e) =>
                    setTempData({ ...tempData, branch: e.target.value })
                  }
                  className="h-11"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="edit-swiftCode" className="text-sm font-medium">
                  SWIFT/BIC Code
                </Label>
                <Input
                  id="edit-swiftCode"
                  placeholder="Enter SWIFT or BIC code"
                  value={tempData.swiftCode || ""}
                  onChange={(e) =>
                    setTempData({ ...tempData, swiftCode: e.target.value })
                  }
                  className="h-11"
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
      <CardContent>
        {(companyData as any)?.bankingInfo?.accountNumber ? (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-muted-foreground mb-4">Bank Account</h4>
            <div className="max-w-md">
              <CreditCardComponent className="w-full">
                <CreditCardFlipper>
                  <CreditCardFront className="bg-gradient-to-br from-slate-800 to-slate-900">
                    <CreditCardChip />
                    <div className="flex flex-col justify-between h-full pt-8 pb-4">
                      <CreditCardNumber className="text-white/90">
                        {(() => {
                          const accountNumber = (companyData as any)?.bankingInfo?.accountNumber || "";
                          const masked = "**** **** **** " + accountNumber.slice(-4);
                          return masked.match(/.{1,4}/g)?.join(" ") || masked;
                        })()}
                      </CreditCardNumber>
                      <div className="flex items-end justify-between mt-auto">
                        <div>
                          <p className="text-xs text-white/60 mb-1">Account Holder</p>
                          <CreditCardName className="text-white text-sm">
                            {(companyData as any)?.bankingInfo?.accountName?.toUpperCase() || "COMPANY NAME"}
                          </CreditCardName>
                        </div>
                        <CreditCardServiceProvider type="Visa" />
                      </div>
                    </div>
                  </CreditCardFront>
                  <CreditCardBack className="bg-gradient-to-br from-slate-800 to-slate-900">
                    <CreditCardMagStripe />
                    <div className="flex flex-col justify-end h-full pb-4 pt-12">
                      <div className="flex items-center justify-between px-4">
                        <div className="space-y-1">
                          <p className="text-xs text-white/60">Bank</p>
                          <p className="text-sm text-white font-medium">
                            {(companyData as any)?.bankingInfo?.bankName || "Bank Name"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-white/60 mb-1">SWIFT</p>
                          <p className="text-sm text-white font-mono">
                            {(companyData as any)?.bankingInfo?.swiftCode || "—"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CreditCardBack>
                </CreditCardFlipper>
              </CreditCardComponent>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
              <CreditCard className="h-8 w-8 text-muted-foreground" />
            </div>
            <h4 className="text-sm font-semibold mb-2">No Banking Information</h4>
            <p className="text-sm text-muted-foreground max-w-sm">
              Add your banking details to enable payment processing and financial transactions.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
    <Card className="bg-transparent  border-0 shadow-none">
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
            <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl">Edit Business Capacity</DialogTitle>
                <DialogDescription className="text-base">
                  Update your company's size and capabilities information
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6">
                <div className="space-y-2">
                  <Label htmlFor="edit-annualTurnover" className="text-sm font-medium">
                    Annual Turnover
                  </Label>
                  <Select
                    value={tempData.annualTurnover}
                    onValueChange={(value) =>
                      setTempData({ ...tempData, annualTurnover: value })
                    }
                  >
                    <SelectTrigger className="w-full h-11">
                      <SelectValue placeholder="Select annual turnover range" />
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
                  <Label htmlFor="edit-yearsInOperation" className="text-sm font-medium">
                    Years in Operation
                  </Label>
                  <Input
                    id="edit-yearsInOperation"
                    type="number"
                    placeholder="Enter number of years"
                    value={tempData.yearsInOperation || ""}
                    onChange={(e) =>
                      setTempData({
                        ...tempData,
                        yearsInOperation: e.target.value,
                      })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="edit-mainClients" className="text-sm font-medium">
                    Main Clients
                  </Label>
                  <Textarea
                    id="edit-mainClients"
                    rows={4}
                    placeholder="List your main clients or client types"
                    value={tempData.mainClients || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, mainClients: e.target.value })
                    }
                    className="resize-none"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="edit-coreCompetencies" className="text-sm font-medium">
                    Core Competencies
                  </Label>
                  <Textarea
                    id="edit-coreCompetencies"
                    rows={5}
                    placeholder="Describe your company's core competencies and expertise areas"
                    value={tempData.coreCompetencies || ""}
                    onChange={(e) =>
                      setTempData({
                        ...tempData,
                        coreCompetencies: e.target.value,
                      })
                    }
                    className="resize-none"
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
        <CardContent>
          {((companyData as any)?.annualTurnover || 
            (companyData as any)?.yearsInOperation || 
            (companyData as any)?.mainClients || 
            (companyData as any)?.coreCompetencies) ? (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InfoRow
                label="Annual Turnover"
                value={
                  (companyData as any)?.annualTurnover
                    ? turnoverLabels[
                        (companyData as any).annualTurnover as keyof typeof turnoverLabels
                      ] || (companyData as any).annualTurnover
                    : undefined
                }
              />
              <InfoRow
                label="Years in Operation"
                value={
                  (companyData as any)?.yearsInOperation
                    ? `${(companyData as any).yearsInOperation} years`
                    : undefined
                }
              />
              <InfoRow
                label="Main Clients"
                value={(companyData as any)?.mainClients ? (
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                    {(companyData as any).mainClients}
                  </p>
                ) : undefined}
                className="sm:col-span-2"
              />
              <InfoRow
                label="Core Competencies"
                value={(companyData as any)?.coreCompetencies ? (
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                    {(companyData as any).coreCompetencies}
                  </p>
                ) : undefined}
                className="sm:col-span-2"
              />
            </dl>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                <BarChart3 className="h-8 w-8 text-muted-foreground" />
              </div>
              <h4 className="text-sm font-semibold mb-2">No Capacity Information</h4>
              <p className="text-sm text-muted-foreground max-w-sm">
                Add information about your company's size, maturity, and capabilities to help potential partners understand your business better.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </>

  );
}
