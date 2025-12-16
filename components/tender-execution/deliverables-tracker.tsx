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
import { CheckCircle2, Clock, XCircle, ExternalLink, Plus, MoreVertical, Edit, Trash2, X } from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";

export interface Deliverable {
  id: string;
  title: string;
  plannedDate: Date;
  deliveredDate?: Date;
  deliveryProofLink?: string;
  status: "pending" | "delivered" | "overdue" | "at-risk";
}

interface DeliverablesTrackerProps {
  tenderId?: Id<"tenders">;
  deliverables?: Deliverable[]; // Optional prop for backward compatibility, but will be ignored if tenderId is provided
}

// Helper function to transform Convex deliverable to component format
const transformDeliverable = (convexDeliverable: {
  _id: Id<"deliverables">;
  _creationTime: number;
  tenderId: Id<"tenders">;
  userId: string;
  title: string;
  plannedDate: number;
  deliveredDate?: number;
  status: "pending" | "delivered" | "overdue" | "at-risk";
  deliveryProofLink?: string;
}): Deliverable => {
  return {
    id: convexDeliverable._id,
    title: convexDeliverable.title,
    plannedDate: new Date(convexDeliverable.plannedDate),
    deliveredDate: convexDeliverable.deliveredDate ? new Date(convexDeliverable.deliveredDate) : undefined,
    status: convexDeliverable.status,
    deliveryProofLink: convexDeliverable.deliveryProofLink,
  };
};

const getStatusBadge = (status: Deliverable["status"]) => {
  switch (status) {
    case "delivered":
      return (
        <Badge variant="default" className="bg-green-500">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Delivered
        </Badge>
      );
    case "overdue":
      return (
        <Badge variant="destructive">
          <XCircle className="h-3 w-3 mr-1" />
          Overdue
        </Badge>
      );
    case "at-risk":
      return (
        <Badge variant="destructive" className="bg-orange-500">
          <Clock className="h-3 w-3 mr-1" />
          At Risk
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
  }
};

const compareSchedule = (deliverable: Deliverable) => {
  if (deliverable.deliveredDate) {
    const daysDiff = differenceInDays(
      deliverable.deliveredDate,
      deliverable.plannedDate
    );
    if (daysDiff < 0) {
      return {
        text: `Delivered ${Math.abs(daysDiff)} days early`,
        variant: "success" as const,
      };
    } else if (daysDiff > 0) {
      return {
        text: `Delivered ${daysDiff} days late`,
        variant: "warning" as const,
      };
    }
    return { text: "Delivered on time", variant: "success" as const };
  }

  const daysUntilDue = differenceInDays(deliverable.plannedDate, new Date());
  if (isPast(deliverable.plannedDate)) {
    return {
      text: `Overdue by ${Math.abs(daysUntilDue)} days`,
      variant: "error" as const,
    };
  }
  if (daysUntilDue <= 7) {
    return { text: `Due in ${daysUntilDue} days`, variant: "warning" as const };
  }
  return { text: `Due in ${daysUntilDue} days`, variant: "info" as const };
};

export function DeliverablesTracker({
  tenderId,
  deliverables: initialDeliverables,
}: DeliverablesTrackerProps) {
  const { user } = useAuthContext();

  // Fetch deliverables from Convex if tenderId is provided
  const convexDeliverables = useQuery(
    api.execution.getDeliverablesByTender,
    tenderId ? { tenderId } : "skip"
  );

  // Transform Convex deliverables to component format
  const deliverablesFromConvex = useMemo(() => {
    if (!convexDeliverables) return [];
    return convexDeliverables.map(transformDeliverable);
  }, [convexDeliverables]);

  // Use Convex data if available, otherwise fall back to initialDeliverables (for backward compatibility)
  const deliverables = tenderId ? deliverablesFromConvex : (initialDeliverables || []);

  // Mutations
  const createDeliverableMutation = useMutation(api.execution.createDeliverable);
  const updateDeliverableMutation = useMutation(api.execution.updateDeliverable);
  const deleteDeliverableMutation = useMutation(api.execution.deleteDeliverable);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [plannedDateStart, setPlannedDateStart] = useState<Date | undefined>();
  const [plannedDateEnd, setPlannedDateEnd] = useState<Date | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingDeliverable, setEditingDeliverable] = useState<Deliverable | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    plannedDate: "",
    deliveredDate: "",
    status: "pending" as Deliverable["status"],
    deliveryProofLink: "",
  });

  // Filter deliverables
  const filteredDeliverables = useMemo(() => {
    return deliverables.filter((deliverable) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        deliverable.title.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === "all" || deliverable.status === statusFilter;

      // Date range filter
      const deliverableDate = deliverable.plannedDate;
      const matchesDateRange =
        (!plannedDateStart || deliverableDate >= plannedDateStart) &&
        (!plannedDateEnd || deliverableDate <= plannedDateEnd);

      return matchesSearch && matchesStatus && matchesDateRange;
    });
  }, [deliverables, searchQuery, statusFilter, plannedDateStart, plannedDateEnd]);

  // Paginate deliverables
  const totalPages = Math.ceil(filteredDeliverables.length / pageSize);
  const paginatedDeliverables = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredDeliverables.slice(startIndex, endIndex);
  }, [filteredDeliverables, currentPage, pageSize]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, plannedDateStart, plannedDateEnd]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleAddDeliverable = () => {
    setEditingDeliverable(null);
    setFormData({
      title: "",
      plannedDate: "",
      deliveredDate: "",
      status: "pending",
      deliveryProofLink: "",
    });
    setDialogOpen(true);
  };

  const handleEditDeliverable = (deliverable: Deliverable) => {
    setEditingDeliverable(deliverable);
    setFormData({
      title: deliverable.title,
      plannedDate: format(deliverable.plannedDate, "yyyy-MM-dd"),
      deliveredDate: deliverable.deliveredDate ? format(deliverable.deliveredDate, "yyyy-MM-dd") : "",
      status: deliverable.status,
      deliveryProofLink: deliverable.deliveryProofLink || "",
    });
    setDialogOpen(true);
  };

  const handleDeleteDeliverable = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (deletingId && user?.id) {
      if (tenderId) {
        // Use Convex mutation
        try {
          await deleteDeliverableMutation({
            deliverableId: deletingId as Id<"deliverables">,
            userId: user.id,
          });
          toast.success("Deliverable deleted successfully");
        } catch (error) {
          console.error("Failed to delete deliverable:", error);
          toast.error("Failed to delete deliverable");
        }
      }
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const handleSaveDeliverable = async () => {
    if (!formData.title || !formData.plannedDate) {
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
      const plannedDateTimestamp = new Date(formData.plannedDate).getTime();
      const deliveredDateTimestamp = formData.deliveredDate ? new Date(formData.deliveredDate).getTime() : undefined;

      if (editingDeliverable) {
        // Update existing deliverable
        await updateDeliverableMutation({
          deliverableId: editingDeliverable.id as Id<"deliverables">,
          userId: user.id,
          title: formData.title,
          plannedDate: plannedDateTimestamp,
          deliveredDate: deliveredDateTimestamp ?? null,
          status: formData.status,
          deliveryProofLink: formData.deliveryProofLink || null,
        });
        toast.success("Deliverable updated successfully");
      } else {
        // Create new deliverable
        // Determine status based on planned date if not explicitly set
        let status = formData.status;
        if (status === "pending") {
          const daysUntilDue = differenceInDays(new Date(formData.plannedDate), new Date());
          if (isPast(new Date(formData.plannedDate))) {
            status = "overdue";
          } else if (daysUntilDue <= 7) {
            status = "at-risk";
          }
        }

        await createDeliverableMutation({
          tenderId,
          userId: user.id,
          title: formData.title,
          plannedDate: plannedDateTimestamp,
          deliveredDate: deliveredDateTimestamp,
          status,
          deliveryProofLink: formData.deliveryProofLink || undefined,
        });
        toast.success("Deliverable created successfully");
      }

      setDialogOpen(false);
      setEditingDeliverable(null);
    } catch (error) {
      console.error("Failed to save deliverable:", error);
      toast.error("Failed to save deliverable");
    }
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setPlannedDateStart(undefined);
    setPlannedDateEnd(undefined);
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    statusFilter !== "all" ||
    plannedDateStart !== undefined ||
    plannedDateEnd !== undefined;

  const columns: ColumnDef<Deliverable>[] = [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Deliverable" />
      ),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.title}</span>
      ),
    },
    {
      accessorKey: "plannedDate",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Planned Date" />
      ),
      cell: ({ row }) => format(row.original.plannedDate, "MMM d, yyyy"),
    },
    {
      accessorKey: "deliveredDate",
      header: "Delivered Date",
      cell: ({ row }) =>
        row.original.deliveredDate
          ? format(row.original.deliveredDate, "MMM d, yyyy")
          : "-",
    },
    {
      id: "schedule",
      header: "Schedule Status",
      cell: ({ row }) => {
        const comparison = compareSchedule(row.original);
        return (
          <span
            className={`text-xs ${
              comparison.variant === "error"
                ? "text-destructive"
                : comparison.variant === "warning"
                ? "text-orange-500"
                : comparison.variant === "success"
                ? "text-green-500"
                : "text-muted-foreground"
            }`}
          >
            {comparison.text}
          </span>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.status),
    },
    {
      id: "proof",
      header: "Delivery Proof",
      cell: ({ row }) =>
        row.original.deliveryProofLink ? (
          <Button variant="ghost" size="sm" asChild>
            <a
              href={row.original.deliveryProofLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const deliverable = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEditDeliverable(deliverable)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDeleteDeliverable(deliverable.id)}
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
    <Card className="p-0 border-none shadow-none  bg-transparent">
      <CardHeader className="">
        <div className="flex items-center justify-between">
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) {
                setEditingDeliverable(null);
                setFormData({
                  title: "",
                  plannedDate: "",
                  deliveredDate: "",
                  status: "pending",
                  deliveryProofLink: "",
                });
              }
            }}
          >
            <Button
              onClick={handleAddDeliverable}
              size="sm"
              className="ml-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Deliverable
            </Button>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingDeliverable ? "Edit Deliverable" : "Add New Deliverable"}
                </DialogTitle>
                <DialogDescription>
                  {editingDeliverable
                    ? "Update the deliverable details below."
                    : "Fill in the details to create a new deliverable."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="Enter deliverable title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="plannedDate">
                      Planned Date <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="plannedDate"
                      type="date"
                      value={formData.plannedDate}
                      onChange={(e) => setFormData({ ...formData, plannedDate: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deliveredDate">Delivered Date</Label>
                    <Input
                      id="deliveredDate"
                      type="date"
                      value={formData.deliveredDate}
                      onChange={(e) => setFormData({ ...formData, deliveredDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value as Deliverable["status"] })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                      <SelectItem value="at-risk">At Risk</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deliveryProofLink">Delivery Proof Link</Label>
                  <Input
                    id="deliveryProofLink"
                    type="url"
                    placeholder="https://example.com/proof"
                    value={formData.deliveryProofLink}
                    onChange={(e) => setFormData({ ...formData, deliveryProofLink: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveDeliverable}>
                  {editingDeliverable ? "Update" : "Create"} Deliverable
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
                placeholder="Search deliverables by title..."
              />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[200px] ml-auto">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="at-risk">At Risk</SelectItem>
                </SelectContent>
              </Select>

              <DateRangeFilter
                label="Planned Date"
                startDate={plannedDateStart}
                endDate={plannedDateEnd}
                onStartDateChange={setPlannedDateStart}
                onEndDateChange={setPlannedDateEnd}
                onClear={() => {
                  setPlannedDateStart(undefined);
                  setPlannedDateEnd(undefined);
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
                {(plannedDateStart || plannedDateEnd) && (
                  <Badge variant="secondary" className="gap-1">
                    Date range
                    <button
                      onClick={() => {
                        setPlannedDateStart(undefined);
                        setPlannedDateEnd(undefined);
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

          {convexDeliverables === undefined && tenderId ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Loading deliverables...
            </div>
          ) : paginatedDeliverables.length > 0 ? (
            <>
              <TableProvider columns={columns} data={paginatedDeliverables}>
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

              {filteredDeliverables.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={filteredDeliverables.length}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
            </>
          ) : (
            <div className="py-12 text-center text-sm text-muted-foreground">
              {hasActiveFilters
                ? "No deliverables found matching your criteria."
                : "No deliverables available. Add your first deliverable to get started."}
            </div>
          )}
        </div>
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the deliverable.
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
