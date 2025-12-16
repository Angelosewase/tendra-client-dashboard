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
import {
  CheckCircle2,
  Clock,
  XCircle,
  ExternalLink,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  X,
} from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";

export interface Milestone {
  id: string;
  title: string;
  dueDate: Date;
  actualDate?: Date;
  status: "pending" | "completed" | "overdue" | "at-risk";
  responsible: string;
  evidenceLink?: string;
}

interface MilestonesManagerProps {
  tenderId?: Id<"tenders">;
  milestones?: Milestone[]; // Optional prop for backward compatibility, but will be ignored if tenderId is provided
}

// Helper function to transform Convex milestone to component format
const transformMilestone = (convexMilestone: {
  _id: Id<"milestones">;
  _creationTime: number;
  tenderId: Id<"tenders">;
  userId: string;
  title: string;
  dueDate: number;
  actualDate?: number;
  status: "pending" | "completed" | "overdue" | "at-risk";
  responsible: string;
  evidenceLink?: string;
}): Milestone => {
  return {
    id: convexMilestone._id,
    title: convexMilestone.title,
    dueDate: new Date(convexMilestone.dueDate),
    actualDate: convexMilestone.actualDate ? new Date(convexMilestone.actualDate) : undefined,
    status: convexMilestone.status,
    responsible: convexMilestone.responsible,
    evidenceLink: convexMilestone.evidenceLink,
  };
};

const getStatusBadge = (status: Milestone["status"]) => {
  switch (status) {
    case "completed":
      return (
        <Badge variant="default" className="bg-green-500">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Completed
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

const getHealthIndicator = (milestone: Milestone) => {
  const daysUntilDue = differenceInDays(milestone.dueDate, new Date());
  if (milestone.status === "completed") return "healthy";
  if (isPast(milestone.dueDate)) return "critical";
  if (daysUntilDue <= 7) return "warning";
  if (daysUntilDue <= 14) return "caution";
  return "healthy";
};

export function MilestonesManager({ tenderId, milestones: initialMilestones }: MilestonesManagerProps) {
  const { user } = useAuthContext();

  // Fetch milestones from Convex if tenderId is provided
  const convexMilestones = useQuery(
    api.execution.getMilestonesByTender,
    tenderId ? { tenderId } : "skip"
  );

  // Transform Convex milestones to component format
  const milestonesFromConvex = useMemo(() => {
    if (!convexMilestones) return [];
    return convexMilestones.map(transformMilestone);
  }, [convexMilestones]);

  // Use Convex data if available, otherwise fall back to initialMilestones (for backward compatibility)
  const milestones = tenderId ? milestonesFromConvex : (initialMilestones || []);

  // Mutations
  const createMilestoneMutation = useMutation(api.execution.createMilestone);
  const updateMilestoneMutation = useMutation(api.execution.updateMilestone);
  const deleteMilestoneMutation = useMutation(api.execution.deleteMilestone);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dueDateStart, setDueDateStart] = useState<Date | undefined>();
  const [dueDateEnd, setDueDateEnd] = useState<Date | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    dueDate: "",
    actualDate: "",
    status: "pending" as Milestone["status"],
    responsible: "",
    evidenceLink: "",
  });

  // Filter milestones
  const filteredMilestones = useMemo(() => {
    return milestones.filter((milestone) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        milestone.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        milestone.responsible.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === "all" || milestone.status === statusFilter;

      // Date range filter
      const milestoneDate = milestone.dueDate;
      const matchesDateRange =
        (!dueDateStart || milestoneDate >= dueDateStart) &&
        (!dueDateEnd || milestoneDate <= dueDateEnd);

      return matchesSearch && matchesStatus && matchesDateRange;
    });
  }, [milestones, searchQuery, statusFilter, dueDateStart, dueDateEnd]);

  // Paginate milestones
  const totalPages = Math.ceil(filteredMilestones.length / pageSize);
  const paginatedMilestones = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredMilestones.slice(startIndex, endIndex);
  }, [filteredMilestones, currentPage, pageSize]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, dueDateStart, dueDateEnd]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleAddMilestone = () => {
    setEditingMilestone(null);
    setFormData({
      title: "",
      dueDate: "",
      actualDate: "",
      status: "pending",
      responsible: "",
      evidenceLink: "",
    });
    setDialogOpen(true);
  };

  const handleEditMilestone = (milestone: Milestone) => {
    setEditingMilestone(milestone);
    setFormData({
      title: milestone.title,
      dueDate: format(milestone.dueDate, "yyyy-MM-dd"),
      actualDate: milestone.actualDate ? format(milestone.actualDate, "yyyy-MM-dd") : "",
      status: milestone.status,
      responsible: milestone.responsible,
      evidenceLink: milestone.evidenceLink || "",
    });
    setDialogOpen(true);
  };

  const handleDeleteMilestone = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (deletingId && user?.id) {
      if (tenderId) {
        // Use Convex mutation
        try {
          await deleteMilestoneMutation({
            milestoneId: deletingId as Id<"milestones">,
            userId: user.id,
          });
          toast.success("Milestone deleted successfully");
        } catch (error) {
          console.error("Failed to delete milestone:", error);
          toast.error("Failed to delete milestone");
        }
      } else {
        // Fallback for local state (backward compatibility)
        // This shouldn't happen if tenderId is provided, but keeping for safety
      }
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const handleSaveMilestone = async () => {
    if (!formData.title || !formData.dueDate || !formData.responsible) {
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
      const dueDateTimestamp = new Date(formData.dueDate).getTime();
      const actualDateTimestamp = formData.actualDate ? new Date(formData.actualDate).getTime() : undefined;

      if (editingMilestone) {
        // Update existing milestone
        await updateMilestoneMutation({
          milestoneId: editingMilestone.id as Id<"milestones">,
          userId: user.id,
          title: formData.title,
          dueDate: dueDateTimestamp,
          actualDate: actualDateTimestamp,
          status: formData.status,
          responsible: formData.responsible,
          evidenceLink: formData.evidenceLink || null,
        });
        toast.success("Milestone updated successfully");
      } else {
        // Create new milestone
        // Determine status based on due date if not explicitly set
        let status = formData.status;
        if (status === "pending") {
          const daysUntilDue = differenceInDays(new Date(formData.dueDate), new Date());
          if (isPast(new Date(formData.dueDate))) {
            status = "overdue";
          } else if (daysUntilDue <= 7) {
            status = "at-risk";
          }
        }

        await createMilestoneMutation({
          tenderId,
          userId: user.id,
          title: formData.title,
          dueDate: dueDateTimestamp,
          actualDate: actualDateTimestamp,
          status,
          responsible: formData.responsible,
          evidenceLink: formData.evidenceLink,
        });
        toast.success("Milestone created successfully");
      }

      setDialogOpen(false);
      setEditingMilestone(null);
    } catch (error) {
      console.error("Failed to save milestone:", error);
      toast.error("Failed to save milestone");
    }
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDueDateStart(undefined);
    setDueDateEnd(undefined);
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    statusFilter !== "all" ||
    dueDateStart !== undefined ||
    dueDateEnd !== undefined;

  const columns: ColumnDef<Milestone>[] = [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Milestone" />
      ),
      cell: ({ row }) => {
        const milestone = row.original;
        const health = getHealthIndicator(milestone);
        return (
          <div className="flex items-center gap-2">
            <div
              className={`h-2 w-2 rounded-full ${
                health === "critical"
                  ? "bg-red-500"
                  : health === "warning"
                    ? "bg-orange-500"
                    : health === "caution"
                      ? "bg-yellow-500"
                      : "bg-green-500"
              }`}
            />
            <span className="font-medium">{milestone.title}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "dueDate",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Due Date" />
      ),
      cell: ({ row }) => format(row.original.dueDate, "MMM d, yyyy"),
    },
    {
      accessorKey: "actualDate",
      header: "Actual Date",
      cell: ({ row }) =>
        row.original.actualDate
          ? format(row.original.actualDate, "MMM d, yyyy")
          : "-",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.status),
    },
    {
      accessorKey: "responsible",
      header: "Responsible",
      cell: ({ row }) => row.original.responsible,
    },
    {
      id: "evidence",
      header: "Evidence",
      cell: ({ row }) =>
        row.original.evidenceLink ? (
          <Button variant="ghost" size="sm" asChild>
            <a href={row.original.evidenceLink} target="_blank" rel="noopener noreferrer">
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
        const milestone = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEditMilestone(milestone)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDeleteMilestone(milestone.id)}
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
          {/* <CardTitle>Milestones</CardTitle> */}
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) {
                setEditingMilestone(null);
                setFormData({
                  title: "",
                  dueDate: "",
                  actualDate: "",
                  status: "pending",
                  responsible: "",
                  evidenceLink: "",
                });
              }
            }}
          >
            <Button
              onClick={handleAddMilestone}
              size="sm"
              className="ml-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Milestone
            </Button>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingMilestone ? "Edit Milestone" : "Add New Milestone"}
                </DialogTitle>
                <DialogDescription>
                  {editingMilestone
                    ? "Update the milestone details below."
                    : "Fill in the details to create a new milestone."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="Enter milestone title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">
                      Due Date <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="actualDate">Actual Date</Label>
                    <Input
                      id="actualDate"
                      type="date"
                      value={formData.actualDate}
                      onChange={(e) => setFormData({ ...formData, actualDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) =>
                        setFormData({ ...formData, status: value as Milestone["status"] })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                        <SelectItem value="at-risk">At Risk</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="responsible">
                      Responsible <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="responsible"
                      placeholder="Enter responsible person/team"
                      value={formData.responsible}
                      onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="evidenceLink">Evidence Link</Label>
                  <Input
                    id="evidenceLink"
                    type="url"
                    placeholder="https://example.com/evidence"
                    value={formData.evidenceLink}
                    onChange={(e) => setFormData({ ...formData, evidenceLink: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveMilestone}>
                  {editingMilestone ? "Update" : "Create"} Milestone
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
                placeholder="Search milestones by title or responsible..."
              />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[200px] ml-auto">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="at-risk">At Risk</SelectItem>
                </SelectContent>
              </Select>

              <DateRangeFilter
                label="Due Date"
                startDate={dueDateStart}
                endDate={dueDateEnd}
                onStartDateChange={setDueDateStart}
                onEndDateChange={setDueDateEnd}
                onClear={() => {
                  setDueDateStart(undefined);
                  setDueDateEnd(undefined);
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
                {(dueDateStart || dueDateEnd) && (
                  <Badge variant="secondary" className="gap-1">
                    Date range
                    <button
                      onClick={() => {
                        setDueDateStart(undefined);
                        setDueDateEnd(undefined);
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

          {convexMilestones === undefined && tenderId ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Loading milestones...
            </div>
          ) : paginatedMilestones.length > 0 ? (
            <>
              <TableProvider columns={columns} data={paginatedMilestones}>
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

              {filteredMilestones.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={filteredMilestones.length}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
            </>
          ) : (
            <div className="py-12 text-center text-sm text-muted-foreground">
              {hasActiveFilters
                ? "No milestones found matching your criteria."
                : "No milestones available. Add your first milestone to get started."}
            </div>
          )}
        </div>
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the milestone.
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

