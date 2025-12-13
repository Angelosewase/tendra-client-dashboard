import React, { useState, useMemo, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
import type { Director, Shareholder } from "@/services/business.service";
import {
  Building2,
  MapPin,
  Users,
  FileText,
  CreditCard,
  BarChart3,
  Edit,
  Plus,
  Trash2,
  Upload,
  Check,
  AlertCircle,
  Globe,
  Mail,
  Phone,
  Calendar,
  Shield,
  X,
  RefreshCcw,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DatePicker } from "@/components/ui/date-picker";

export const InfoRow = ({
  label,
  value,
  className = "",
}: {
  label: string;
  value: any;
  className?: string;
}) => {
  const isEmpty = !value || value === "—" || (typeof value === "string" && value.trim() === "");
  
  return (
    <div className={`${className}`}>
      <dt className="text-sm font-medium text-muted-foreground mb-1">{label}</dt>
      <dd className={`text-sm font-medium ${isEmpty ? "text-muted-foreground italic" : "text-foreground"}`}>
        {isEmpty ? "Not provided" : value}
      </dd>
    </div>
  );
};

const CompanyInformationTab = () => {
  const { token, user } = useAuthContext();
  const getProfile = useAction(api.business.getProfile);
  const updateBusiness = useAction(api.business.updateBusiness);
  const createBusiness = useAction(api.business.createBusiness);

  const [companyProfile, setCompanyProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Load profile
  useEffect(() => {
    if (!token || !user?.id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    getProfile({ userId: user.id })
      .then((result) => {
        setCompanyProfile(result);
        setError(null);
      })
      .catch((err) => {
        setError(err);
        setCompanyProfile(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [token, user?.id, getProfile]);

  // Transform backend data to frontend format
  const companyData = useMemo(() => {
    if (!companyProfile) {
      return {
        businessName: "",
        tradingName: "",
        registrationNumber: "",
        registrationDate: "",
        businessType: "",
        industry: "",
        description: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        region: "",
        postalCode: "",
        country: "",
        email: "",
        phoneNumber: "",
        website: "",
        ownershipType: "",
        numberOfEmployees: "",
        directors: [],
        shareholders: [],
        taxIdentificationNumber: "",
        businessLicenseNumber: "",
        businessLicenseExpiry: "",
        bankName: "",
        accountName: "",
        accountNumber: "",
        branch: "",
        swiftCode: "",
        annualTurnover: "",
        yearsInOperation: "",
        mainClients: "",
        coreCompetencies: "",
        verificationStatus: "pending",
      };
    }

    const data = companyProfile as any;
    return {
      _id: data._id,
      businessName: data.name || data.businessName || "",
      tradingName: data.tradingName || "",
      registrationNumber: data.registrationNumber || "",
      registrationDate: data.registrationDate
        ? typeof data.registrationDate === "string"
          ? data.registrationDate
          : format(new Date(data.registrationDate), "yyyy-MM-dd")
        : "",
      businessType: data.businessType || "",
      industry: data.industry || "",
      description: data.description || "",
      addressLine1: data.addressLine1 || "",
      addressLine2: data.addressLine2 || "",
      city: data.city || "",
      region: data.region || "",
      postalCode: data.postalCode || "",
      country: data.country || "",
      email: data.email || "",
      phoneNumber: data.phoneNumber || "",
      website: data.website || "",
      ownershipType: data.ownershipType || "",
      numberOfEmployees: data.numberOfEmployees || "",
      directors: data.directors || [],
      shareholders: data.shareholders || [],
      taxIdentificationNumber: data.taxIdentificationNumber || "",
      businessLicenseNumber: data.businessLicenseNumber || "",
      businessLicenseExpiry: data.businessLicenseExpiry
        ? typeof data.businessLicenseExpiry === "string"
          ? data.businessLicenseExpiry
          : format(new Date(data.businessLicenseExpiry), "yyyy-MM-dd")
        : "",
      bankName: data.bankingInfo?.bankName || "",
      accountName: data.bankingInfo?.accountName || "",
      accountNumber: data.bankingInfo?.accountNumber || "",
      branch: data.bankingInfo?.branch || "",
      swiftCode: data.bankingInfo?.swiftCode || "",
      annualTurnover: data.annualTurnover || "",
      yearsInOperation: data.yearsInOperation || "",
      mainClients: data.mainClients || "",
      coreCompetencies: data.coreCompetencies || "",
      verificationStatus: data.verificationStatus || "pending",
    };
  }, [companyProfile]);

  const [editDialogOpen, setEditDialogOpen] = useState<string | null>(null);
  const [tempData, setTempData] = useState<any>({});

  const openEditDialog = (section: string) => {
    setTempData({ ...companyData });
    setEditDialogOpen(section);
  };

  const handleSave = async () => {
    if (!user?.id) {
      toast.error("Authentication required");
      return;
    }

    setIsUpdating(true);
    try {
      if (!companyData._id) {
        // Create new business if doesn't exist
        const createData: any = {
          name: tempData.businessName,
          ...tempData,
          bankingInfo: tempData.bankName
            ? {
                bankName: tempData.bankName,
                accountName: tempData.accountName,
                accountNumber: tempData.accountNumber,
                branch: tempData.branch,
                swiftCode: tempData.swiftCode,
              }
            : undefined,
        };
        // Remove system fields
        delete createData._id;
        delete createData.id;
        delete createData._creationTime;
        delete createData.userId;
        delete createData.bankName;
        delete createData.accountName;
        delete createData.accountNumber;
        delete createData.branch;
        delete createData.swiftCode;
        await createBusiness({ userId: user.id, ...createData });
        toast.success("Company created successfully");
        // Reload profile
        const result = await getProfile({ userId: user.id });
        setCompanyProfile(result);
      } else {
        // Update existing business
        const updateData: any = { ...tempData };
        
        // Remove system fields that shouldn't be in the update
        delete updateData._id;
        delete updateData.id;
        delete updateData._creationTime;
        delete updateData.userId;
        
        // Transform banking info
        if (updateData.bankName || updateData.accountName) {
          updateData.bankingInfo = {
            bankName: updateData.bankName,
            accountName: updateData.accountName,
            accountNumber: updateData.accountNumber,
            branch: updateData.branch,
            swiftCode: updateData.swiftCode,
          };
          delete updateData.bankName;
          delete updateData.accountName;
          delete updateData.accountNumber;
          delete updateData.branch;
          delete updateData.swiftCode;
        }
        // Map businessName to name for backend
        if (updateData.businessName) {
          updateData.name = updateData.businessName;
          delete updateData.businessName;
        }
        await updateBusiness({
          id: companyData._id as Id<"businesses">,
          userId: user.id,
          ...updateData,
        });
        toast.success("Company information updated successfully");
        // Reload profile
        const result = await getProfile({ userId: user.id });
        setCompanyProfile(result);
      }
      setEditDialogOpen(null);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save company information");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    setTempData({});
    setEditDialogOpen(null);
  };

  const businessTypeLabels = {
    limited: "Limited Company",
    partnership: "Partnership",
    sole: "Sole Proprietor",
    ngo: "NGO",
    cooperative: "Cooperative",
  };

  const industryLabels = {
    construction: "Construction",
    ict: "ICT & Technology",
    agriculture: "Agriculture",
    manufacturing: "Manufacturing",
    services: "Professional Services",
    retail: "Retail & Trade",
  };

  const ownershipTypeLabels = {
    private: "Private",
    public: "Public",
    government: "Government",
    partnership: "Partnership",
  };

  const turnoverLabels = {
    "0-100k": "$0 - $100,000",
    "100k-500k": "$100,000 - $500,000",
    "500k-1m": "$500,000 - $1M",
    "1m-5m": "$1M - $5M",
    "5m+": "$5M+",
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading company information...</p>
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
            Failed to load company information. Please try again.{" "}
            {error.message}
            <Button onClick={() => window.location.reload()}>
              <RefreshCcw className="w-4 h-4 mr-2" />
              Reload
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Create Profile Dialog - Always available */}
      <Dialog
        open={editDialogOpen === "basic"}
        onOpenChange={(open) => !open && handleCancel()}
      >
        <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {companyProfile ? "Edit Basic Information" : "Create Company Profile"}
            </DialogTitle>
            <DialogDescription className="text-base">
              {companyProfile 
                ? "Update your company's core identification details"
                : "Fill in your company's core identification details to get started"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6">
            <div className="space-y-2">
              <Label
                htmlFor="edit-businessName"
                className="text-sm font-medium"
              >
                Business Name *
              </Label>
              <Input
                id="edit-businessName"
                placeholder="Enter your business name"
                value={tempData.businessName || ""}
                onChange={(e) =>
                  setTempData({ ...tempData, businessName: e.target.value })
                }
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="edit-tradingName"
                className="text-sm font-medium"
              >
                Trading Name
              </Label>
              <Input
                id="edit-tradingName"
                placeholder="Enter trading name (if different)"
                value={tempData.tradingName || ""}
                onChange={(e) =>
                  setTempData({ ...tempData, tradingName: e.target.value })
                }
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="edit-registrationNumber"
                className="text-sm font-medium"
              >
                Registration Number *
              </Label>
              <Input
                id="edit-registrationNumber"
                placeholder="Enter company registration number"
                value={tempData.registrationNumber || ""}
                onChange={(e) =>
                  setTempData({
                    ...tempData,
                    registrationNumber: e.target.value,
                  })
                }
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="edit-registrationDate"
                className="text-sm font-medium"
              >
                Registration Date *
              </Label>
              <DatePicker
                value={
                  tempData.registrationDate
                    ? typeof tempData.registrationDate === "string"
                      ? parseISO(tempData.registrationDate)
                      : tempData.registrationDate
                    : undefined
                }
                onChange={(date) =>
                  setTempData({
                    ...tempData,
                    registrationDate: date
                      ? format(date, "yyyy-MM-dd")
                      : "",
                  })
                }
                placeholder="Select registration date"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="edit-businessType"
                className="text-sm font-medium"
              >
                Business Type *
              </Label>
              <Select
                value={tempData.businessType}
                onValueChange={(value) =>
                  setTempData({ ...tempData, businessType: value })
                }
              >
                <SelectTrigger className="w-full h-11">
                  <SelectValue placeholder="Select business type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="limited">Limited Company</SelectItem>
                  <SelectItem value="partnership">Partnership</SelectItem>
                  <SelectItem value="sole">Sole Proprietor</SelectItem>
                  <SelectItem value="ngo">NGO</SelectItem>
                  <SelectItem value="cooperative">Cooperative</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="edit-industry"
                className="text-sm font-medium"
              >
                Industry *
              </Label>
              <Select
                value={tempData.industry}
                onValueChange={(value) =>
                  setTempData({ ...tempData, industry: value })
                }
              >
                <SelectTrigger className="w-full h-11">
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="construction">Construction</SelectItem>
                  <SelectItem value="ict">ICT & Technology</SelectItem>
                  <SelectItem value="agriculture">Agriculture</SelectItem>
                  <SelectItem value="manufacturing">
                    Manufacturing
                  </SelectItem>
                  <SelectItem value="services">
                    Professional Services
                  </SelectItem>
                  <SelectItem value="retail">Retail & Trade</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label
                htmlFor="edit-description"
                className="text-sm font-medium"
              >
                Company Description
              </Label>
              <Textarea
                id="edit-description"
                rows={5}
                placeholder="Describe your company's business activities and services"
                value={tempData.description || ""}
                onChange={(e) =>
                  setTempData({ ...tempData, description: e.target.value })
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
              onClick={handleSave}
              disabled={isUpdating}
              className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
            >
              <Check className="w-4 h-4 mr-2" />
              {isUpdating ? "Saving..." : companyProfile ? "Save Changes" : "Create Profile"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Empty state when no company profile exists */}
      {!companyProfile && !isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <Building2 className="h-10 w-10 text-muted-foreground" />
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold">No Company Profile</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              You haven't created a company profile yet. Click the button below to get started.
            </p>
          </div>
          <Button
            onClick={() => openEditDialog("basic")}
            className="mt-4"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Company Profile
          </Button>
        </div>
      ) : (
        <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Badge
          variant={
            companyData.verificationStatus === "verified"
              ? "default"
              : "secondary"
          }
          className="h-8 px-4 w-fit"
        >
          <Shield className="w-4 h-4 mr-2" />
          {companyData.verificationStatus === "verified"
            ? "Verified"
            : "Pending Verification"}
        </Badge>
      </div>

      {/* Basic Information */}
      <Card className="bg-transparent shadow-none border-0">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 pb-4 ">
          <div className="flex items-center space-x-2 ">
            <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <div>
              <CardTitle className="text-lg sm:text-xl">
                Basic Information
              </CardTitle>
              <CardDescription className="text-sm">
                Core company identification details
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={() => openEditDialog("basic")}
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InfoRow label="Business Name" value={companyData.businessName} />
            <InfoRow label="Trading Name" value={companyData.tradingName} />
            <InfoRow
              label="Registration Number"
              value={companyData.registrationNumber}
            />
            <InfoRow
              label="Registration Date"
              value={
                companyData.registrationDate
                  ? new Date(companyData.registrationDate).toLocaleDateString()
                  : undefined
              }
            />
            <InfoRow
              label="Business Type"
              value={
                businessTypeLabels[
                  companyData.businessType as keyof typeof businessTypeLabels
                ] ||
                companyData.businessType ||
                undefined
              }
            />
            <InfoRow
              label="Industry"
              value={
                industryLabels[
                  companyData.industry as keyof typeof industryLabels
                ] ||
                companyData.industry ||
                undefined
              }
            />
            <InfoRow
              label="Description"
              value={
                companyData.description ? (
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                    {companyData.description}
                  </p>
                ) : undefined
              }
              className="sm:col-span-2"
            />
          </dl>
        </CardContent>
      </Card>

      {/* Contact & Location */}
      <Card className="bg-transparent shadow-none border-0">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 pb-4">
          <div className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <div>
              <CardTitle className="text-lg sm:text-xl">
                Contact & Location
              </CardTitle>
              <CardDescription className="text-sm">
                Physical address and contact details
              </CardDescription>
            </div>
          </div>
          <Dialog
            open={editDialogOpen === "contact"}
            onOpenChange={(open) => !open && handleCancel()}
          >
            <DialogTrigger asChild>
              <Button
                onClick={() => openEditDialog("contact")}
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
                <DialogTitle className="text-2xl">
                  Edit Contact & Location
                </DialogTitle>
                <DialogDescription className="text-base">
                  Update your company's address and contact information
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6">
                <div className="space-y-2 sm:col-span-2">
                  <Label
                    htmlFor="edit-addressLine1"
                    className="text-sm font-medium"
                  >
                    Address Line 1 *
                  </Label>
                  <Input
                    id="edit-addressLine1"
                    placeholder="Enter street address"
                    value={tempData.addressLine1 || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, addressLine1: e.target.value })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label
                    htmlFor="edit-addressLine2"
                    className="text-sm font-medium"
                  >
                    Address Line 2
                  </Label>
                  <Input
                    id="edit-addressLine2"
                    placeholder="Enter apartment, suite, or unit number (optional)"
                    value={tempData.addressLine2 || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, addressLine2: e.target.value })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-city" className="text-sm font-medium">
                    City *
                  </Label>
                  <Input
                    id="edit-city"
                    placeholder="Enter city name"
                    value={tempData.city || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, city: e.target.value })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-region" className="text-sm font-medium">
                    Region/State *
                  </Label>
                  <Input
                    id="edit-region"
                    placeholder="Enter state or region"
                    value={tempData.region || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, region: e.target.value })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="edit-postalCode"
                    className="text-sm font-medium"
                  >
                    Postal Code
                  </Label>
                  <Input
                    id="edit-postalCode"
                    placeholder="Enter postal or zip code"
                    value={tempData.postalCode || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, postalCode: e.target.value })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-country" className="text-sm font-medium">
                    Country *
                  </Label>
                  <Input
                    id="edit-country"
                    placeholder="Enter country name"
                    value={tempData.country || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, country: e.target.value })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-email" className="text-sm font-medium">
                    Email Address *
                  </Label>
                  <Input
                    id="edit-email"
                    type="email"
                    placeholder="company@example.com"
                    value={tempData.email || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, email: e.target.value })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="edit-phoneNumber"
                    className="text-sm font-medium"
                  >
                    Phone Number *
                  </Label>
                  <Input
                    id="edit-phoneNumber"
                    type="tel"
                    placeholder="+1234567890"
                    value={tempData.phoneNumber || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, phoneNumber: e.target.value })
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="edit-website" className="text-sm font-medium">
                    Website
                  </Label>
                  <Input
                    id="edit-website"
                    type="url"
                    placeholder="https://www.example.com"
                    value={tempData.website || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, website: e.target.value })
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
                  onClick={handleSave}
                  disabled={isUpdating}
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                >
                  <Check className="w-4 h-4 mr-2" />
                  {isUpdating ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="sm:col-span-2 p-4 bg-muted/30 rounded-lg border">
              <dt className="text-sm font-medium text-muted-foreground mb-2">
                Address
              </dt>
              <dd className="text-sm font-medium leading-relaxed">
                {companyData.addressLine1 || companyData.city || companyData.country ? (
                  <>
                    {companyData.addressLine1 && (
                      <>
                        {companyData.addressLine1}
                        {companyData.addressLine2 && (
                          <>
                            <br />
                            {companyData.addressLine2}
                          </>
                        )}
                        <br />
                      </>
                    )}
                    {(companyData.city || companyData.region || companyData.postalCode) && (
                      <>
                        {[companyData.city, companyData.region].filter(Boolean).join(", ")}
                        {companyData.postalCode && ` ${companyData.postalCode}`}
                        <br />
                      </>
                    )}
                    {companyData.country}
                  </>
                ) : (
                  <span className="text-muted-foreground italic">Not provided</span>
                )}
              </dd>
            </div>
            <InfoRow label="Email" value={companyData.email} />
            <InfoRow label="Phone" value={companyData.phoneNumber} />
            <InfoRow
              label="Website"
              value={
                companyData.website ? (
                  <a
                    href={companyData.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {companyData.website}
                  </a>
                ) : undefined
              }
              className="sm:col-span-2"
            />
          </dl>
        </CardContent>
      </Card>
        </>
      )}
    </div>
  );
};

export default CompanyInformationTab;
