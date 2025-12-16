"use client";

import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TableProvider,
  TableHeader,
  TableHeaderGroup,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableColumnHeader,
  type ColumnDef,
} from "@/components/kibo-ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SearchBar } from "@/components/projects/search-bar";
import { Pagination } from "@/components/projects/pagination";
import { DateRangeFilter } from "@/components/projects/date-range-filter";
import { AlertTriangle, CheckCircle2, Clock, XCircle, Plus, MoreVertical, Edit, Trash2, X } from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";

export interface Resource {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  vendor?: string;
  cost?: number;
  currency?: string;
  expectedArrival: Date;
  status: "pending" | "ordered" | "in-transit" | "received" | "delayed";
  milestoneThreat?: string;
}

interface ResourceProcurementProps {
  tenderId?: Id<"tenders">;
  resources?: Resource[]; // Optional prop for backward compatibility, but will be ignored if tenderId is provided
}

// Helper function to transform Convex resource to component format
const transformResource = (convexResource: {
  _id: Id<"resources">;
  _creationTime: number;
  tenderId: Id<"tenders">;
  userId: string;
  name: string;
  quantity: number;
  unit: string;
  vendor?: string;
  cost?: number;
  currency?: string;
  expectedArrival: number;
  status: "pending" | "ordered" | "in-transit" | "received" | "delayed";
  milestoneThreat?: string;
}): Resource => {
  return {
    id: convexResource._id,
    name: convexResource.name,
    quantity: convexResource.quantity,
    unit: convexResource.unit,
    vendor: convexResource.vendor,
    cost: convexResource.cost,
    currency: convexResource.currency,
    expectedArrival: new Date(convexResource.expectedArrival),
    status: convexResource.status,
    milestoneThreat: convexResource.milestoneThreat,
  };
};

const getStatusBadge = (status: Resource["status"]) => {
  switch (status) {
    case "received":
      return (
        <Badge variant="default" className="bg-green-500">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Received
        </Badge>
      );
    case "in-transit":
      return (
        <Badge variant="default" className="bg-blue-500">
          <Clock className="h-3 w-3 mr-1" />
          In Transit
        </Badge>
      );
    case "ordered":
      return (
        <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          Ordered
        </Badge>
      );
    case "delayed":
      return (
        <Badge variant="destructive">
          <XCircle className="h-3 w-3 mr-1" />
          Delayed
        </Badge>
      );
    default:
      return (
        <Badge variant="outline">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
  }
};

const checkThreat = (resource: Resource) => {
  if (!resource.milestoneThreat) return null;
  const daysUntilArrival = differenceInDays(resource.expectedArrival, new Date());
  const isOverdue = isPast(resource.expectedArrival);
  
  if (isOverdue || daysUntilArrival <= 7) {
    return (
      <div className="flex items-center gap-1 text-xs text-destructive">
        <AlertTriangle className="h-3 w-3" />
        <span>Threatens milestone</span>
      </div>
    );
  }
  return null;
};

export function ResourceProcurement({ tenderId, resources: initialResources }: ResourceProcurementProps) {
  const { user } = useAuthContext();

  // Fetch resources from Convex if tenderId is provided
  const convexResources = useQuery(
    api.execution.getResourcesByTender,
    tenderId ? { tenderId } : "skip"
  );

  // Transform Convex resources to component format
  const resourcesFromConvex = useMemo(() => {
    if (!convexResources) return [];
    return convexResources.map(transformResource);
  }, [convexResources]);

  // Use Convex data if available, otherwise fall back to initialResources (for backward compatibility)
  const resources = tenderId ? resourcesFromConvex : (initialResources || []);

  // Mutations
  const createResourceMutation = useMutation(api.execution.createResource);
  const updateResourceMutation = useMutation(api.execution.updateResource);
  const deleteResourceMutation = useMutation(api.execution.deleteResource);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [arrivalDateStart, setArrivalDateStart] = useState<Date | undefined>();
  const [arrivalDateEnd, setArrivalDateEnd] = useState<Date | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    quantity: "",
    unit: "",
    vendor: "",
    cost: "",
    currency: "USD",
    expectedArrival: "",
    status: "pending" as Resource["status"],
    milestoneThreat: "",
  });

  // Filter resources
  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (resource.vendor && resource.vendor.toLowerCase().includes(searchQuery.toLowerCase()));

      // Status filter
      const matchesStatus = statusFilter === "all" || resource.status === statusFilter;

      // Date range filter
      const resourceDate = resource.expectedArrival;
      const matchesDateRange =
        (!arrivalDateStart || resourceDate >= arrivalDateStart) &&
        (!arrivalDateEnd || resourceDate <= arrivalDateEnd);

      return matchesSearch && matchesStatus && matchesDateRange;
    });
  }, [resources, searchQuery, statusFilter, arrivalDateStart, arrivalDateEnd]);

  // Paginate resources
  const totalPages = Math.ceil(filteredResources.length / pageSize);
  const paginatedResources = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredResources.slice(startIndex, endIndex);
  }, [filteredResources, currentPage, pageSize]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, arrivalDateStart, arrivalDateEnd]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleAddResource = () => {
    setEditingResource(null);
    setFormData({
      name: "",
      quantity: "",
      unit: "",
      vendor: "",
      cost: "",
      currency: "USD",
      expectedArrival: "",
      status: "pending",
      milestoneThreat: "",
    });
    setDialogOpen(true);
  };

  const handleEditResource = (resource: Resource) => {
    setEditingResource(resource);
    setFormData({
      name: resource.name,
      quantity: resource.quantity.toString(),
      unit: resource.unit,
      vendor: resource.vendor || "",
      cost: resource.cost?.toString() || "",
      currency: resource.currency || "USD",
      expectedArrival: format(resource.expectedArrival, "yyyy-MM-dd"),
      status: resource.status,
      milestoneThreat: resource.milestoneThreat || "",
    });
    setDialogOpen(true);
  };

  const handleDeleteResource = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (deletingId && user?.id) {
      if (tenderId) {
        // Use Convex mutation
        try {
          await deleteResourceMutation({
            resourceId: deletingId as Id<"resources">,
            userId: user.id,
          });
          toast.success("Resource deleted successfully");
        } catch (error) {
          console.error("Failed to delete resource:", error);
          toast.error("Failed to delete resource");
        }
      }
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const handleSaveResource = async () => {
    if (!formData.name || !formData.quantity || !formData.unit || !formData.expectedArrival) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!user?.id) {
      toast.error("User not authenticated");
      return;
    }

    if (!tenderId) {
      toast.error("Tender ID is required");
      return;
    }

    try {
      const expectedArrivalTimestamp = new Date(formData.expectedArrival).getTime();

      if (editingResource) {
        // Update existing resource
        await updateResourceMutation({
          resourceId: editingResource.id as Id<"resources">,
          userId: user.id,
          name: formData.name,
          quantity: parseInt(formData.quantity),
          unit: formData.unit,
          vendor: formData.vendor || null,
          cost: formData.cost ? parseFloat(formData.cost) : null,
          currency: formData.currency || null,
          expectedArrival: expectedArrivalTimestamp,
          status: formData.status,
          milestoneThreat: formData.milestoneThreat || null,
        });
        toast.success("Resource updated successfully");
      } else {
        // Create new resource
        await createResourceMutation({
          tenderId,
          userId: user.id,
          name: formData.name,
          quantity: parseInt(formData.quantity),
          unit: formData.unit,
          vendor: formData.vendor || undefined,
          cost: formData.cost ? parseFloat(formData.cost) : undefined,
          currency: formData.currency || undefined,
          expectedArrival: expectedArrivalTimestamp,
          status: formData.status,
          milestoneThreat: formData.milestoneThreat || undefined,
        });
        toast.success("Resource created successfully");
      }

      setDialogOpen(false);
      setEditingResource(null);
    } catch (error) {
      console.error("Failed to save resource:", error);
      toast.error("Failed to save resource");
    }
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setArrivalDateStart(undefined);
    setArrivalDateEnd(undefined);
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    statusFilter !== "all" ||
    arrivalDateStart !== undefined ||
    arrivalDateEnd !== undefined;

  const columns: ColumnDef<Resource>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Resource/Item" />
      ),
      cell: ({ row }) => {
        const resource = row.original;
        const threat = checkThreat(resource);
        return (
          <div className="space-y-1">
            <span className="font-medium">{resource.name}</span>
            {threat}
          </div>
        );
      },
    },
    {
      accessorKey: "quantity",
      header: "Quantity",
      cell: ({ row }) => `${row.original.quantity} ${row.original.unit}`,
    },
    {
      accessorKey: "vendor",
      header: "Vendor",
      cell: ({ row }) => row.original.vendor || "-",
    },
    {
      accessorKey: "cost",
      header: "Cost",
      cell: ({ row }) =>
        row.original.cost
          ? `${row.original.currency || "USD"} ${row.original.cost.toLocaleString()}`
          : "-",
    },
    {
      accessorKey: "expectedArrival",
      header: "Expected Arrival",
      cell: ({ row }) => format(row.original.expectedArrival, "MMM d, yyyy"),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.status),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const resource = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEditResource(resource)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDeleteResource(resource.id)}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <Card className="p-0 border-none shadow-none bg-transparent">
      <CardHeader className="">
        <div className="flex items-center justify-between">
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) {
                setEditingResource(null);
                setFormData({
                  name: "",
                  quantity: "",
                  unit: "",
                  vendor: "",
                  cost: "",
                  currency: "USD",
                  expectedArrival: "",
                  status: "pending",
                  milestoneThreat: "",
                });
              }
            }}
          >
            <Button
              onClick={handleAddResource}
              size="sm"
              className="ml-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Resource
            </Button>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingResource ? "Edit Resource" : "Add New Resource"}
                </DialogTitle>
                <DialogDescription>
                  {editingResource
                    ? "Update the resource details below."
                    : "Fill in the details to create a new resource."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Resource/Item Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="Enter resource name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">
                      Quantity <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="quantity"
                      type="number"
                      placeholder="0"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="unit">
                      Unit <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="unit"
                      placeholder="bags, units, etc."
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="expectedArrival">
                      Expected Arrival <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="expectedArrival"
                      type="date"
                      value={formData.expectedArrival}
                      onChange={(e) => setFormData({ ...formData, expectedArrival: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vendor">Vendor</Label>
                    <Input
                      id="vendor"
                      placeholder="Enter vendor name"
                      value={formData.vendor}
                      onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) =>
                        setFormData({ ...formData, status: value as Resource["status"] })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="ordered">Ordered</SelectItem>
                        <SelectItem value="in-transit">In Transit</SelectItem>
                        <SelectItem value="received">Received</SelectItem>
                        <SelectItem value="delayed">Delayed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cost">Cost</Label>
                    <Input
                      id="cost"
                      type="number"
                      placeholder="0.00"
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      value={formData.currency}
                      onValueChange={(value) =>
                        setFormData({ ...formData, currency: value })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                        <SelectItem value="KES">KES</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="milestoneThreat">Milestone Threat (ID)</Label>
                  <Input
                    id="milestoneThreat"
                    placeholder="e.g., m1, m2 (optional)"
                    value={formData.milestoneThreat}
                    onChange={(e) => setFormData({ ...formData, milestoneThreat: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveResource}>
                  {editingResource ? "Update" : "Create"} Resource
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className=" ">
          <div className="">
            
            <div className="flex flex-wrap items-center gap-3  mb-4 -mt-4">
              <div className="flex-1">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search resources by name or vendor..."
              />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[200px] ml-auto">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="ordered">Ordered</SelectItem>
                  <SelectItem value="in-transit">In Transit</SelectItem>
                  <SelectItem value="received">Received</SelectItem>
                  <SelectItem value="delayed">Delayed</SelectItem>
                </SelectContent>
              </Select>

              <DateRangeFilter
                label="Expected Arrival"
                startDate={arrivalDateStart}
                endDate={arrivalDateEnd}
                onStartDateChange={setArrivalDateStart}
                onEndDateChange={setArrivalDateEnd}
                onClear={() => {
                  setArrivalDateStart(undefined);
                  setArrivalDateEnd(undefined);
                }}
              />

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="h-9 text-muted-foreground hover:text-foreground"
                >
                  <X className="mr-1.5 h-4 w-4" />
                  Clear filters
                </Button>
              )}
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 text-sm mb-4">
                <span className="text-muted-foreground">Active filters:</span>
                {searchQuery && (
                  <Badge variant="secondary" className="gap-1">
                    Search: {searchQuery}
                    <button
                      onClick={() => setSearchQuery("")}
                      className="ml-1 rounded-full hover:bg-muted"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {statusFilter !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    Status: {statusFilter}
                    <button
                      onClick={() => setStatusFilter("all")}
                      className="ml-1 rounded-full hover:bg-muted"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {(arrivalDateStart || arrivalDateEnd) && (
                  <Badge variant="secondary" className="gap-1">
                    Date range
                    <button
                      onClick={() => {
                        setArrivalDateStart(undefined);
                        setArrivalDateEnd(undefined);
                      }}
                      className="ml-1 rounded-full hover:bg-muted"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
              </div>
            )}
          </div>

          {convexResources === undefined && tenderId ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Loading resources...
            </div>
          ) : paginatedResources.length > 0 ? (
            <>
              <TableProvider columns={columns} data={paginatedResources}>
                <TableHeader>
                  {({ headerGroup }) => (
                    <TableHeaderGroup headerGroup={headerGroup}>
                      {({ header }) => <TableHead header={header} />}
                    </TableHeaderGroup>
                  )}
                </TableHeader>
                <TableBody>
                  {({ row }) => (
                    <TableRow row={row}>
                      {({ cell }) => <TableCell cell={cell} />}
                    </TableRow>
                  )}
                </TableBody>
              </TableProvider>

              {filteredResources.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={filteredResources.length}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
            </>
          ) : (
            <div className="py-12 text-center text-sm text-muted-foreground">
              {hasActiveFilters
                ? "No resources found matching your criteria."
                : "No resources available. Add your first resource to get started."}
            </div>
          )}
        </div>
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the resource.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletingId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
