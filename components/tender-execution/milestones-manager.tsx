"use client";

import { useState, useMemo, useEffect } from "react";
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
  milestones?: Milestone[];
}

const defaultMilestones: Milestone[] = [
  {
    id: "m1",
    title: "Contract Signing",
    dueDate: new Date(2024, 0, 15),
    actualDate: new Date(2024, 0, 12),
    status: "completed",
    responsible: "Legal Team",
    evidenceLink: "/documents/contract-signed.pdf",
  },
  {
    id: "m2",
    title: "Initial Payment Received",
    dueDate: new Date(2024, 0, 30),
    actualDate: new Date(2024, 0, 28),
    status: "completed",
    responsible: "Finance Team",
    evidenceLink: "/documents/payment-receipt.pdf",
  },
  {
    id: "m3",
    title: "Resource Mobilization Complete",
    dueDate: new Date(2024, 1, 15),
    status: "at-risk",
    responsible: "Operations Manager",
  },
  {
    id: "m4",
    title: "First Deliverable Submission",
    dueDate: new Date(2024, 2, 1),
    status: "pending",
    responsible: "Project Manager",
  },
  {
    id: "m5",
    title: "Mid-term Review",
    dueDate: new Date(2024, 4, 1),
    status: "pending",
    responsible: "Project Manager",
  },
];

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

export function MilestonesManager({ milestones: initialMilestones = defaultMilestones }: MilestonesManagerProps) {
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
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

  const confirmDelete = () => {
    if (deletingId) {
      setMilestones(milestones.filter((m) => m.id !== deletingId));
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const handleSaveMilestone = () => {
    if (!formData.title || !formData.dueDate || !formData.responsible) {
      alert("Please fill in all required fields");
      return;
    }

    const milestoneData: Milestone = {
      id: editingMilestone?.id || `m${Date.now()}`,
      title: formData.title,
      dueDate: new Date(formData.dueDate),
      actualDate: formData.actualDate ? new Date(formData.actualDate) : undefined,
      status: formData.status,
      responsible: formData.responsible,
      evidenceLink: formData.evidenceLink || undefined,
    };

    if (editingMilestone) {
      setMilestones(milestones.map((m) => (m.id === editingMilestone.id ? milestoneData : m)));
    } else {
      setMilestones([...milestones, milestoneData]);
    }

    setDialogOpen(false);
    setEditingMilestone(null);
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

          {paginatedMilestones.length > 0 ? (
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

