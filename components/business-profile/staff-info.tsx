"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Check,
  Plus,
  Trash2,
  Users,
  X,
  RefreshCcw,
  AlertCircle,
} from "lucide-react";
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
import { Badge } from "../ui/badge";

export default function StaffInfo() {
  const [isEditing, setIsEditing] = useState(false);
  const [tempData, setTempData] = useState({
    ownershipType: "",
    numberOfEmployees: "",
    directors: [{ name: "", position: "", idNumber: "", nationality: "" }],
    shareholders: [{ name: "", percentage: "" }],
  });
  const { token, user } = useAuthContext();
  const getProfile = useAction(api.business.getProfile);
  const updateBusiness = useAction(api.business.updateBusiness);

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
  
  // Initialize tempData from companyData
  useEffect(() => {
    const data = companyData as any;
    setTempData({
      ownershipType: data?.ownershipType || "",
      numberOfEmployees: data?.numberOfEmployees || "",
      directors: data?.directors?.length > 0 
        ? data.directors 
        : [{ name: "", position: "", idNumber: "", nationality: "" }],
      shareholders: data?.shareholders?.length > 0 
        ? data.shareholders 
        : [{ name: "", percentage: "" }],
    });
  }, [companyData]);
  
  const handleCancel = () => {
    const data = companyData as any;
    setTempData({
      ownershipType: data?.ownershipType || "",
      numberOfEmployees: data?.numberOfEmployees || "",
      directors: data?.directors?.length > 0 
        ? data.directors 
        : [{ name: "", position: "", idNumber: "", nationality: "" }],
      shareholders: data?.shareholders?.length > 0 
        ? data.shareholders 
        : [{ name: "", percentage: "" }],
    });
    setIsEditing(false);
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
      toast.success("Staff information updated successfully");
      // Reload profile
      const result = await getProfile({ userId: user.id });
      setCompanyData(result);
      setIsEditing(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to update staff information");
    } finally {
      setIsUpdating(false);
    }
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
    (newDirectors[index] as any)[field] = value;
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
    (newShareholders[index] as any)[field] = value;
    setTempData({ ...tempData, shareholders: newShareholders });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading staff information...</p>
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
            Failed to load staff information. Please try again.{" "}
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
    <Card className="bg-transparent shadow-none  border-0">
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
        {!isEditing ? (
          <Button
            onClick={() => setIsEditing(true)}
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            Edit
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              onClick={handleCancel}
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
            >
              <X className="w-4 h-4 mr-2" />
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
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Ownership Type and Number of Employees */}
        {isEditing ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="ownershipType" className="text-sm font-medium">
                Ownership Type *
              </Label>
              <Select
                value={tempData.ownershipType}
                onValueChange={(value) =>
                  setTempData({ ...tempData, ownershipType: value })
                }
              >
                <SelectTrigger className="w-full h-11">
                  <SelectValue placeholder="Select ownership type" />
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
              <Label htmlFor="numberOfEmployees" className="text-sm font-medium">
                Number of Employees *
              </Label>
              <Input
                id="numberOfEmployees"
                type="number"
                placeholder="Enter total number of employees"
                value={tempData.numberOfEmployees || ""}
                onChange={(e) =>
                  setTempData({
                    ...tempData,
                    numberOfEmployees: e.target.value,
                  })
                }
                className="h-11"
              />
            </div>
          </div>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InfoRow
              label="Ownership Type"
              value={(companyData as any)?.ownershipType || "—"}
            />
            <InfoRow
              label="Number of Employees"
              value={(companyData as any)?.numberOfEmployees || "—"}
            />
          </dl>
        )}

        {/* Directors Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-medium text-muted-foreground">Directors</h4>
            {isEditing && (
              <Button
                onClick={addDirector}
                variant="outline"
                size="sm"
                className="text-blue-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Director
              </Button>
            )}
          </div>
          <div className="space-y-3">
            {isEditing ? (
              tempData.directors?.length > 0 ? (
                tempData.directors.map((director: any, index: number) => (
                  <Card key={index} className="p-0 border-none shadow-none">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Full Name</Label>
                        <Input
                          placeholder="Enter director's full name"
                          value={director.name}
                          onChange={(e) =>
                            updateDirector(index, "name", e.target.value)
                          }
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Position</Label>
                        <Input
                          placeholder="Enter position or role"
                          value={director.position}
                          onChange={(e) =>
                            updateDirector(index, "position", e.target.value)
                          }
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">ID Number</Label>
                        <Input
                          placeholder="Enter identification number"
                          value={director.idNumber}
                          onChange={(e) =>
                            updateDirector(index, "idNumber", e.target.value)
                          }
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Nationality</Label>
                        <Input
                          placeholder="Enter nationality"
                          value={director.nationality}
                          onChange={(e) =>
                            updateDirector(index, "nationality", e.target.value)
                          }
                          className="h-11"
                        />
                      </div>
                    </div>
                    {tempData.directors.length > 1 && (
                      <Button
                        onClick={() => removeDirector(index)}
                        variant="ghost"
                        size="sm"
                        className="mt-4 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remove Director
                      </Button>
                    )}
                  </Card>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No directors added</p>
              )
            ) : (
              (companyData as any)?.directors?.length > 0 ? (
                (companyData as any).directors.map((director: any, index: number) => (
                  <div key={index} className="p-4 bg-muted/30 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-foreground mb-1">
                          {director.name || "Not provided"}
                        </p>
                        {director.position && (
                          <p className="text-xs text-muted-foreground mb-2">
                            {director.position}
                          </p>
                        )}
                        {(director.idNumber || director.nationality) && (
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            {director.idNumber && (
                              <span>ID: {director.idNumber}</span>
                            )}
                            {director.nationality && (
                              <span>• {director.nationality}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-8 px-4 text-center border border-dashed rounded-lg bg-muted/20">
                  <Users className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No directors added yet</p>
                </div>
              )
            )}
          </div>
        </div>

        {/* Shareholders Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-medium text-muted-foreground">
              Shareholders
            </h4>
            {isEditing && (
              <Button
                onClick={addShareholder}
                variant="outline"
                size="sm"
                className="text-blue-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Shareholder
              </Button>
            )}
          </div>
          <div className="space-y-3">
            {isEditing ? (
              tempData.shareholders?.length > 0 ? (
                tempData.shareholders.map((shareholder: any, index: number) => (
                  <Card key={index} className="p-0 border-none shadow-none">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Shareholder Name</Label>
                        <Input
                          placeholder="Enter shareholder's name"
                          value={shareholder.name}
                          onChange={(e) =>
                            updateShareholder(index, "name", e.target.value)
                          }
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Ownership Percentage</Label>
                        <Input
                          placeholder="Enter ownership percentage"
                          type="number"
                          value={shareholder.percentage}
                          onChange={(e) =>
                            updateShareholder(
                              index,
                              "percentage",
                              e.target.value
                            )
                          }
                          className="h-11"
                        />
                      </div>
                    </div>
                    {tempData.shareholders.length > 1 && (
                      <Button
                        onClick={() => removeShareholder(index)}
                        variant="ghost"
                        size="sm"
                        className="mt-4 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remove Shareholder
                      </Button>
                    )}
                  </Card>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No shareholders added</p>
              )
            ) : (
              (companyData as any)?.shareholders?.length > 0 ? (
                (companyData as any).shareholders.map((shareholder: any, index: number) => (
                  <div
                    key={index}
                    className="p-4 bg-muted/30 rounded-lg border hover:bg-muted/50 transition-colors flex justify-between items-center"
                  >
                    <p className="font-semibold text-sm text-foreground">{shareholder.name || "Not provided"}</p>
                    {shareholder.percentage && (
                      <Badge variant="secondary" className="font-medium">
                        {shareholder.percentage}%
                      </Badge>
                    )}
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-8 px-4 text-center border border-dashed rounded-lg bg-muted/20">
                  <Users className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No shareholders added yet</p>
                </div>
              )
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
