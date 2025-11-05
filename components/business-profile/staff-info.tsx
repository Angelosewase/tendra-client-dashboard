"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  AlertCircle,
  Check,
  CreditCard,
  Edit,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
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
import { Badge } from "../ui/badge";

export default function StaffInfo() {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [tempData, setTempData] = useState({
    ownershipType: "",
    numberOfEmployees: "",
    directors: [{ name: "", position: "", idNumber: "", nationality: "" }],
    shareholders: [{ name: "", percentage: "" }],
  });
  const { data: companyData } = useCompanyProfile();
  const { mutate: updateCompanyInfo, isPending: updateMutationPending } =
    useUpdateCompanyInfo();
  const handleCancel = () => {
    setEditDialogOpen(false);
  };
  const handleSave = () => {
    console.log(tempData);
    updateCompanyInfo({ id: companyData?._id || "", data: tempData });
    setEditDialogOpen(false);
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

  return (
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
                disabled={updateMutationPending}
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
              >
                <Check className="w-4 h-4 mr-2" />
                {updateMutationPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="space-y-6">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <InfoRow
            label="Ownership Type"
            value={(companyData as any)?.ownershipType}
          />
          <InfoRow
            label="Number of Employees"
            value={(companyData as any)?.numberOfEmployees}
          />
        </dl>

        <div>
          <h4 className="text-sm font-medium text-gray-500 mb-3">Directors</h4>
          <div className="space-y-2">
            {(companyData as any)?.directors.map(
              (director: any, index: number) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-sm">
                    {director.name} - {director.position}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    ID: {director.idNumber} | {director.nationality}
                  </p>
                </div>
              )
            )}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-500 mb-3">
            Shareholders
          </h4>
          <div className="space-y-2">
            {(companyData as any)?.shareholders.map(
              (shareholder: any, index: number) => (
                <div
                  key={index}
                  className="p-3 bg-gray-50 rounded-lg flex justify-between items-center"
                >
                  <p className="font-medium text-sm">{shareholder.name}</p>
                  <Badge variant="secondary">{shareholder.percentage}%</Badge>
                </div>
              )
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
