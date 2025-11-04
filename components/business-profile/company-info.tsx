import React, { useState } from "react";
import { format } from "date-fns";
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

const CompanyInformationTab = () => {
  const [companyData, setCompanyData] = useState({
    businessName: "Tech Innovations Ltd",
    tradingName: "TechInno",
    registrationNumber: "RW-2021-12345",
    registrationDate: "2021-03-15",
    businessType: "limited",
    industry: "ict",
    description:
      "A leading technology solutions provider specializing in custom software development, cloud infrastructure, and digital transformation services for enterprises across East Africa.",
    addressLine1: "KN 4 Ave, Nyarugenge",
    addressLine2: "Kigali Heights Building, 5th Floor",
    city: "Kigali",
    region: "Kigali City",
    postalCode: "4285",
    country: "Rwanda",
    email: "info@techinno.rw",
    phoneNumber: "+250 788 123 456",
    website: "https://www.techinno.rw",
    ownershipType: "private",
    numberOfEmployees: "45",
    directors: [
      {
        name: "Jean Claude Uwimana",
        position: "CEO",
        idNumber: "1198012345678901",
        nationality: "Rwandan",
      },
      {
        name: "Sarah Mutesi",
        position: "CTO",
        idNumber: "1199023456789012",
        nationality: "Rwandan",
      },
    ],
    shareholders: [
      { name: "Jean Claude Uwimana", percentage: "60" },
      { name: "Sarah Mutesi", percentage: "40" },
    ],
    taxIdentificationNumber: "100123456",
    businessLicenseNumber: "BL-2021-5678",
    businessLicenseExpiry: "2026-03-15",
    bankName: "Bank of Kigali",
    accountName: "Tech Innovations Ltd",
    accountNumber: "4001234567890",
    branch: "Kigali Main Branch",
    swiftCode: "BKIGRWRW",
    annualTurnover: "500k-1m",
    yearsInOperation: "4",
    mainClients:
      "Ministry of ICT, Rwanda Development Board, Private sector companies",
    coreCompetencies:
      "Custom Software Development, Cloud Solutions (AWS, Azure), Mobile App Development, IT Consulting, Digital Transformation",
    verificationStatus: "verified",
  });

  const [editDialogOpen, setEditDialogOpen] = useState(null);
  const [tempData, setTempData] = useState<any>({
    businessName: "",
    tradingName: "",
    registrationNumber: "",
    registrationDate: "",
    businessType: "",
    industry: "",
    description: "",
  });

  const openEditDialog = (section: any) => {
    setTempData({ ...companyData });
    setEditDialogOpen(section);
  };

  const handleSave = () => {
    setCompanyData({ ...tempData } as any);
    setEditDialogOpen(null);
  };

  const handleCancel = () => {
    setTempData({});
    setEditDialogOpen(null);
  };

  const addDirector = () => {
    setTempData({
      ...tempData,
      directors: [
        ...tempData.directors,
        { name: "", position: "", idNumber: "", nationality: "" },
      ],
    });
  };

  const removeDirector = (index: any) => {
    setTempData({
      ...tempData,
      directors: tempData.directors.filter((_: any, i: number) => i !== index),
    });
  };

  const updateDirector = (index: any, field: any, value: any) => {
    const newDirectors = [...tempData.directors];
    newDirectors[index][field] = value;
    setTempData({ ...tempData, directors: newDirectors });
  };

  const addShareholder = () => {
    setTempData({
      ...tempData,
      shareholders: [...tempData.shareholders, { name: "", percentage: "" }],
    });
  };

  const removeShareholder = (index: any) => {
    setTempData({
      ...tempData,
      shareholders: tempData.shareholders.filter(
        (_: any, i: number) => i !== index
      ),
    });
  };

  const updateShareholder = (index: any, field: any, value: any) => {
    const newShareholders = [...tempData.shareholders];
    newShareholders[index][field] = value;
    setTempData({ ...tempData, shareholders: newShareholders });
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

  const InfoRow = ({
    label,
    value,
    className = "",
  }: {
    label: string;
    value: any;
    className?: string;
  }) => (
    <div className={`${className}`}>
      <dt className="text-sm font-medium text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm text-gray-900">{value || "—"}</dd>
    </div>
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Company Information
          </h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">
            View and manage your company profile
          </p>
        </div>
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
      <Card className="bg-transparent  border-0">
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
          <Dialog
            open={editDialogOpen === "basic"}
            onOpenChange={(open) => !open && handleCancel()}
          >
            <DialogTrigger asChild>
              <Button
                onClick={() => openEditDialog("basic")}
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
                <DialogTitle>Edit Basic Information</DialogTitle>
                <DialogDescription>
                  Update your company's core identification details
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-businessName">Business Name *</Label>
                  <Input
                    id="edit-businessName"
                    value={tempData.businessName || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, businessName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-tradingName">Trading Name</Label>
                  <Input
                    id="edit-tradingName"
                    value={tempData.tradingName || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, tradingName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-registrationNumber">
                    Registration Number *
                  </Label>
                  <Input
                    id="edit-registrationNumber"
                    value={tempData.registrationNumber || ""}
                    onChange={(e) =>
                      setTempData({
                        ...tempData,
                        registrationNumber: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-registrationDate">
                    Registration Date *
                  </Label>
                  <DatePicker
                    value={tempData.registrationDate || undefined}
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
                  <Label htmlFor="edit-businessType">Business Type *</Label>
                  <Select
                    value={tempData.businessType}
                    onValueChange={(value) =>
                      setTempData({ ...tempData, businessType: value })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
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
                  <Label htmlFor="edit-industry">Industry *</Label>
                  <Select
                    value={tempData.industry}
                    onValueChange={(value) =>
                      setTempData({ ...tempData, industry: value })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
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
                  <Label htmlFor="edit-description">Company Description</Label>
                  <Textarea
                    id="edit-description"
                    rows={4}
                    value={tempData.description || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, description: e.target.value })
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
                  onClick={handleSave}
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent >
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <InfoRow label="Business Name" value={companyData.businessName} />
            <InfoRow label="Trading Name" value={companyData.tradingName} />
            <InfoRow
              label="Registration Number"
              value={companyData.registrationNumber}
            />
            <InfoRow
              label="Registration Date"
              value={new Date(
                companyData.registrationDate
              ).toLocaleDateString()}
            />
            <InfoRow
              label="Business Type"
              value={
                businessTypeLabels[
                  companyData.businessType as keyof typeof businessTypeLabels
                ]
              }
            />
            <InfoRow
              label="Industry"
              value={
                industryLabels[
                  companyData.industry as keyof typeof industryLabels
                ]
              }
            />
            <InfoRow
              label="Description"
              value={companyData.description}
              className="sm:col-span-2"
            />
          </dl>
        </CardContent>
      </Card>

      {/* Contact & Location */}
      <Card className="bg-transparent  border-0">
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
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Contact & Location</DialogTitle>
                <DialogDescription>
                  Update your company's address and contact information
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="edit-addressLine1">Address Line 1 *</Label>
                  <Input
                    id="edit-addressLine1"
                    value={tempData.addressLine1 || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, addressLine1: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="edit-addressLine2">Address Line 2</Label>
                  <Input
                    id="edit-addressLine2"
                    value={tempData.addressLine2 || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, addressLine2: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-city">City *</Label>
                  <Input
                    id="edit-city"
                    value={tempData.city || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, city: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-region">Region/State *</Label>
                  <Input
                    id="edit-region"
                    value={tempData.region || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, region: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-postalCode">Postal Code</Label>
                  <Input
                    id="edit-postalCode"
                    value={tempData.postalCode || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, postalCode: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-country">Country *</Label>
                  <Input
                    id="edit-country"
                    value={tempData.country || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, country: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-email">Email Address *</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={tempData.email || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, email: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-phoneNumber">Phone Number *</Label>
                  <Input
                    id="edit-phoneNumber"
                    type="tel"
                    value={tempData.phoneNumber || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, phoneNumber: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="edit-website">Website</Label>
                  <Input
                    id="edit-website"
                    type="url"
                    value={tempData.website || ""}
                    onChange={(e) =>
                      setTempData({ ...tempData, website: e.target.value })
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
                  onClick={handleSave}
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-gray-500">Address</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {companyData.addressLine1}
                <br />
                {companyData.addressLine2 && (
                  <>
                    {companyData.addressLine2}
                    <br />
                  </>
                )}
                {companyData.city}, {companyData.region}{" "}
                {companyData.postalCode}
                <br />
                {companyData.country}
              </dd>
            </div>
            <InfoRow label="Email" value={companyData.email} />
            <InfoRow label="Phone" value={companyData.phoneNumber} />
            <InfoRow
              label="Website"
              value={companyData.website}
              className="sm:col-span-2"
            />
          </dl>
        </CardContent>
      </Card>

      {/* Ownership & Structure */}
      <Card className="bg-transparent  border-0">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 pb-4">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <div>
              <CardTitle className="text-lg sm:text-xl">
                Ownership & Structure
              </CardTitle>
              <CardDescription className="text-sm">
                Company leadership and ownership details
              </CardDescription>
            </div>
          </div>
          <Dialog
            open={editDialogOpen === "ownership"}
            onOpenChange={(open) => !open && handleCancel()}
          >
            <DialogTrigger asChild>
              <Button
                onClick={() => openEditDialog("ownership")}
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Ownership & Structure</DialogTitle>
                <DialogDescription>
                  Update company leadership and ownership information
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-ownershipType">Ownership Type *</Label>
                    <Select
                      value={tempData.ownershipType}
                      onValueChange={(value) =>
                        setTempData({ ...tempData, ownershipType: value })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="private">Private</SelectItem>
                        <SelectItem value="public">Public</SelectItem>
                        <SelectItem value="government">Government</SelectItem>
                        <SelectItem value="partnership">Partnership</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-numberOfEmployees">
                      Number of Employees *
                    </Label>
                    <Input
                      id="edit-numberOfEmployees"
                      type="number"
                      value={tempData.numberOfEmployees || ""}
                      onChange={(e) =>
                        setTempData({
                          ...tempData,
                          numberOfEmployees: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base">Directors</Label>
                    <Button
                      onClick={addDirector}
                      variant="outline"
                      size="sm"
                      className="text-blue-600"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Director
                    </Button>
                  </div>
                  {tempData.directors?.map((director: any, index: number) => (
                    <Card key={index} className="p-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                          placeholder="Full Name"
                          value={director.name}
                          onChange={(e) =>
                            updateDirector(index, "name", e.target.value)
                          }
                        />
                        <Input
                          placeholder="Position"
                          value={director.position}
                          onChange={(e) =>
                            updateDirector(index, "position", e.target.value)
                          }
                        />
                        <Input
                          placeholder="ID Number"
                          value={director.idNumber}
                          onChange={(e) =>
                            updateDirector(index, "idNumber", e.target.value)
                          }
                        />
                        <Input
                          placeholder="Nationality"
                          value={director.nationality}
                          onChange={(e) =>
                            updateDirector(index, "nationality", e.target.value)
                          }
                        />
                      </div>
                      {tempData.directors.length > 1 && (
                        <Button
                          onClick={() => removeDirector(index)}
                          variant="ghost"
                          size="sm"
                          className="mt-2 text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Remove
                        </Button>
                      )}
                    </Card>
                  ))}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base">Shareholders</Label>
                    <Button
                      onClick={addShareholder}
                      variant="outline"
                      size="sm"
                      className="text-blue-600"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Shareholder
                    </Button>
                  </div>
                  {tempData.shareholders?.map(
                    (shareholder: any, index: number) => (
                      <Card key={index} className="p-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Input
                            placeholder="Shareholder Name"
                            value={shareholder.name}
                            onChange={(e) =>
                              updateShareholder(index, "name", e.target.value)
                            }
                          />
                          <Input
                            placeholder="Ownership %"
                            type="number"
                            value={shareholder.percentage}
                            onChange={(e) =>
                              updateShareholder(
                                index,
                                "percentage",
                                e.target.value
                              )
                            }
                          />
                        </div>
                        {tempData.shareholders.length > 1 && (
                          <Button
                            onClick={() => removeShareholder(index)}
                            variant="ghost"
                            size="sm"
                            className="mt-2 text-red-600"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remove
                          </Button>
                        )}
                      </Card>
                    )
                  )}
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
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent className="space-y-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <InfoRow
              label="Ownership Type"
              value={
                ownershipTypeLabels[
                  companyData.ownershipType as keyof typeof ownershipTypeLabels
                ]
              }
            />
            <InfoRow
              label="Number of Employees"
              value={companyData.numberOfEmployees}
            />
          </dl>

          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-3">
              Directors
            </h4>
            <div className="space-y-2">
              {companyData.directors.map((director, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-sm">
                    {director.name} - {director.position}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    ID: {director.idNumber} | {director.nationality}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-3">
              Shareholders
            </h4>
            <div className="space-y-2">
              {companyData.shareholders.map((shareholder, index) => (
                <div
                  key={index}
                  className="p-3 bg-gray-50 rounded-lg flex justify-between items-center"
                >
                  <p className="font-medium text-sm">{shareholder.name}</p>
                  <Badge variant="secondary">{shareholder.percentage}%</Badge>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Registration & Licensing */}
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
            open={editDialogOpen === "licensing"}
            onOpenChange={(open) => !open && handleCancel()}
          >
            <DialogTrigger asChild>
              <Button
                onClick={() => openEditDialog("licensing")}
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
                      value={tempData.businessLicenseExpiry || undefined}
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
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent className="space-y-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <InfoRow
              label="Tax Identification Number"
              value={companyData.taxIdentificationNumber}
            />
            <InfoRow
              label="Business License Number"
              value={companyData.businessLicenseNumber}
            />
            <InfoRow
              label="License Expiry Date"
              value={new Date(
                companyData.businessLicenseExpiry
              ).toLocaleDateString()}
            />
          </dl>

          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-3">
              Documents
            </h4>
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

      {/* Banking Information */}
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
                  Banking information is securely stored and used only for
                  payment processing.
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
                  onClick={handleSave}
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <InfoRow label="Bank Name" value={companyData.bankName} />
            <InfoRow label="Account Name" value={companyData.accountName} />
            <InfoRow
              label="Account Number"
              value={`****${companyData.accountNumber.slice(-4)}`}
            />
            <InfoRow label="Branch" value={companyData.branch} />
            <InfoRow
              label="SWIFT Code"
              value={companyData.swiftCode}
              className="sm:col-span-2"
            />
          </dl>
        </CardContent>
      </Card>

      {/* Business Capacity */}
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
                  onClick={handleSave}
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Save Changes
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
                turnoverLabels[
                  companyData.annualTurnover as keyof typeof turnoverLabels
                ]
              }
            />
            <InfoRow
              label="Years in Operation"
              value={`${companyData.yearsInOperation} years`}
            />
            <InfoRow
              label="Main Clients"
              value={companyData.mainClients}
              className="sm:col-span-2"
            />
            <InfoRow
              label="Core Competencies"
              value={companyData.coreCompetencies}
              className="sm:col-span-2"
            />
          </dl>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompanyInformationTab;
