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
import { AlertTriangle, AlertCircle, Info, Plus, MoreVertical, Edit, Trash2, X } from "lucide-react";

export interface IssueOrRisk {
  id: string;
  title: string;
  type: "issue" | "risk";
  severity: "low" | "medium" | "high" | "critical";
  owner: string;
  mitigation?: string;
  status: "open" | "mitigated" | "resolved" | "closed";
  score?: number;
}

interface IssuesRisksProps {
  tenderId?: Id<"tenders">;
  items?: IssueOrRisk[]; // Optional prop for backward compatibility, but will be ignored if tenderId is provided
}

const defaultItems: IssueOrRisk[] = [
  {
    id: "i1",
    title: "Delay in material procurement",
    type: "issue",
    severity: "high",
    owner: "Procurement Manager",
    mitigation: "Engaging alternative suppliers",
    status: "open",
    score: 7.5,
  },
  {
    id: "r1",
    title: "Potential weather disruption",
    type: "risk",
    severity: "medium",
    owner: "Project Manager",
    mitigation: "Contingency plan in place",
    status: "mitigated",
    score: 5.0,
  },
  {
    id: "i2",
    title: "Key personnel unavailability",
    type: "issue",
    severity: "critical",
    owner: "HR Manager",
    mitigation: "Backup team assigned",
    status: "resolved",
    score: 9.0,
  },
  {
    id: "r2",
    title: "Currency fluctuation risk",
    type: "risk",
    severity: "low",
    owner: "Finance Manager",
    status: "open",
    score: 3.0,
  },
];

const getSeverityBadge = (severity: IssueOrRisk["severity"]) => {
  const variants = {
    critical: "destructive",
    high: "default",
    medium: "secondary",
    low: "outline",
  } as const;

  const icons = {
    critical: AlertCircle,
    high: AlertTriangle,
    medium: AlertTriangle,
    low: Info,
  };

  const Icon = icons[severity];

  return (
    <Badge variant={variants[severity]} className="text-xs">
      <Icon className="h-3 w-3 mr-1" />
      {severity}
    </Badge>
  );
};

const getStatusBadge = (status: IssueOrRisk["status"]) => {
  switch (status) {
    case "resolved":
    case "closed":
      return <Badge variant="default" className="bg-green-500">Resolved</Badge>;
    case "mitigated":
      return <Badge variant="secondary">Mitigated</Badge>;
    default:
      return <Badge variant="outline">Open</Badge>;
  }
};

const getHeatmapColor = (score?: number) => {
  if (!score) return "bg-gray-200";
  if (score >= 8) return "bg-red-500";
  if (score >= 6) return "bg-orange-500";
  if (score >= 4) return "bg-yellow-500";
  return "bg-green-500";
};

// Helper function to transform Convex issue/risk to component format
const transformIssueRisk = (convexIssueRisk: {
  _id: Id<"issuesRisks">;
  _creationTime: number;
  tenderId: Id<"tenders">;
  userId: string;
  title: string;
  type: "issue" | "risk";
  severity: "low" | "medium" | "high" | "critical";
  owner: string;
  mitigation?: string;
  status: "open" | "mitigated" | "resolved" | "closed";
  score?: number;
}): IssueOrRisk => {
  return {
    id: convexIssueRisk._id,
    title: convexIssueRisk.title,
    type: convexIssueRisk.type,
    severity: convexIssueRisk.severity,
    owner: convexIssueRisk.owner,
    mitigation: convexIssueRisk.mitigation,
    status: convexIssueRisk.status,
    score: convexIssueRisk.score,
  };
};

export function IssuesRisks({ tenderId, items: initialItems = defaultItems }: IssuesRisksProps) {
  const { user } = useAuthContext();

  // Fetch issues/risks from Convex if tenderId is provided
  const convexIssuesRisks = useQuery(
    api.execution.getIssuesRisksByTender,
    tenderId ? { tenderId } : "skip"
  );

  // Transform Convex issues/risks to component format
  const itemsFromConvex = useMemo(() => {
    if (!convexIssuesRisks) return [];
    return convexIssuesRisks.map(transformIssueRisk);
  }, [convexIssuesRisks]);

  // Use Convex data if available, otherwise fall back to initialItems (for backward compatibility)
  const [items, setItems] = useState<IssueOrRisk[]>(initialItems);

  // Update local state when Convex data changes
  useEffect(() => {
    if (tenderId && itemsFromConvex) {
      setItems(itemsFromConvex);
    } else if (!tenderId && initialItems) {
      setItems(initialItems);
    }
  }, [tenderId, itemsFromConvex, initialItems]);

  // Mutations
  const createIssueRiskMutation = useMutation(api.execution.createIssueRisk);
  const updateIssueRiskMutation = useMutation(api.execution.updateIssueRisk);
  const deleteIssueRiskMutation = useMutation(api.execution.deleteIssueRisk);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<IssueOrRisk | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    type: "issue" as IssueOrRisk["type"],
    severity: "low" as IssueOrRisk["severity"],
    owner: "",
    mitigation: "",
    status: "open" as IssueOrRisk["status"],
    score: "",
  });

  // Filter items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.mitigation && item.mitigation.toLowerCase().includes(searchQuery.toLowerCase()));

      // Type filter
      const matchesType = typeFilter === "all" || item.type === typeFilter;

      // Severity filter
      const matchesSeverity = severityFilter === "all" || item.severity === severityFilter;

      // Status filter
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesType && matchesSeverity && matchesStatus;
    });
  }, [items, searchQuery, typeFilter, severityFilter, statusFilter]);

  // Paginate items
  const totalPages = Math.ceil(filteredItems.length / pageSize);
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, typeFilter, severityFilter, statusFilter]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleAddItem = () => {
    setEditingItem(null);
    setFormData({
      title: "",
      type: "issue",
      severity: "low",
      owner: "",
      mitigation: "",
      status: "open",
      score: "",
    });
    setDialogOpen(true);
  };

  const handleEditItem = (item: IssueOrRisk) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      type: item.type,
      severity: item.severity,
      owner: item.owner,
      mitigation: item.mitigation || "",
      status: item.status,
      score: item.score?.toString() || "",
    });
    setDialogOpen(true);
  };

  const handleDeleteItem = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;

    if (tenderId && user?.id) {
      // Use Convex mutation
      try {
        await deleteIssueRiskMutation({
          issueRiskId: deletingId as Id<"issuesRisks">,
          userId: user.id,
        });
        toast.success("Issue/Risk deleted successfully");
        setDeleteDialogOpen(false);
        setDeletingId(null);
      } catch (error) {
        console.error("Failed to delete issue/risk:", error);
        toast.error("Failed to delete issue/risk");
      }
    } else {
      // Fallback for local state (backward compatibility)
      setItems(items.filter((i) => i.id !== deletingId));
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const handleSaveItem = async () => {
    if (!formData.title || !formData.owner) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!user?.id) {
      toast.error("User not authenticated");
      return;
    }

    if (tenderId) {
      // Use Convex mutations
      try {
        const scoreValue = formData.score ? parseFloat(formData.score) : undefined;

        if (editingItem) {
          // Update existing issue/risk
          await updateIssueRiskMutation({
            issueRiskId: editingItem.id as Id<"issuesRisks">,
            userId: user.id,
            title: formData.title,
            type: formData.type,
            severity: formData.severity,
            owner: formData.owner,
            mitigation: formData.mitigation || null,
            status: formData.status,
            score: scoreValue !== undefined ? scoreValue : null,
          });
          toast.success("Issue/Risk updated successfully");
        } else {
          // Create new issue/risk
          await createIssueRiskMutation({
            tenderId,
            userId: user.id,
            title: formData.title,
            type: formData.type,
            severity: formData.severity,
            owner: formData.owner,
            mitigation: formData.mitigation,
            status: formData.status,
            score: scoreValue,
          });
          toast.success("Issue/Risk created successfully");
        }

        setDialogOpen(false);
        setEditingItem(null);
      } catch (error) {
        console.error("Failed to save issue/risk:", error);
        toast.error("Failed to save issue/risk");
      }
    } else {
      // Fallback for local state (backward compatibility)
      const itemData: IssueOrRisk = {
        id: editingItem?.id || `i${Date.now()}`,
        title: formData.title,
        type: formData.type,
        severity: formData.severity,
        owner: formData.owner,
        mitigation: formData.mitigation || undefined,
        status: formData.status,
        score: formData.score ? parseFloat(formData.score) : undefined,
      };

      if (editingItem) {
        setItems(items.map((i) => (i.id === editingItem.id ? itemData : i)));
      } else {
        setItems([...items, itemData]);
      }

      setDialogOpen(false);
      setEditingItem(null);
    }
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setSeverityFilter("all");
    setStatusFilter("all");
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    typeFilter !== "all" ||
    severityFilter !== "all" ||
    statusFilter !== "all";

  const columns: ColumnDef<IssueOrRisk>[] = [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Issue/Risk" />
      ),
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="flex items-center gap-2">
            <div
              className={`h-3 w-3 rounded-full ${getHeatmapColor(item.score)}`}
              title={`Severity Score: ${item.score || "N/A"}`}
            />
            <div className="flex-1">
              <span className="font-medium">{item.title}</span>
              <Badge variant="outline" className="ml-2 text-xs">
                {item.type}
              </Badge>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "severity",
      header: "Severity",
      cell: ({ row }) => getSeverityBadge(row.original.severity),
    },
    {
      accessorKey: "owner",
      header: "Owner",
      cell: ({ row }) => row.original.owner,
    },
    {
      accessorKey: "mitigation",
      header: "Mitigation",
      cell: ({ row }) => row.original.mitigation || "-",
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
        const item = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEditItem(item)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDeleteItem(item.id)}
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
                setEditingItem(null);
                setFormData({
                  title: "",
                  type: "issue",
                  severity: "low",
                  owner: "",
                  mitigation: "",
                  status: "open",
                  score: "",
                });
              }
            }}
          >
            <Button
              onClick={handleAddItem}
              size="sm"
              className="ml-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Issue/Risk
            </Button>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingItem ? "Edit Issue/Risk" : "Add New Issue/Risk"}
                </DialogTitle>
                <DialogDescription>
                  {editingItem
                    ? "Update the issue/risk details below."
                    : "Fill in the details to create a new issue or risk."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="Enter issue/risk title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="type">Type</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) =>
                        setFormData({ ...formData, type: value as IssueOrRisk["type"] })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="issue">Issue</SelectItem>
                        <SelectItem value="risk">Risk</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="severity">Severity</Label>
                    <Select
                      value={formData.severity}
                      onValueChange={(value) =>
                        setFormData({ ...formData, severity: value as IssueOrRisk["severity"] })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="owner">
                      Owner <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="owner"
                      placeholder="Enter owner name"
                      value={formData.owner}
                      onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) =>
                        setFormData({ ...formData, status: value as IssueOrRisk["status"] })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="mitigated">Mitigated</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mitigation">Mitigation</Label>
                  <Input
                    id="mitigation"
                    placeholder="Enter mitigation strategy"
                    value={formData.mitigation}
                    onChange={(e) => setFormData({ ...formData, mitigation: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="score">Severity Score (0-10)</Label>
                  <Input
                    id="score"
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    placeholder="0.0"
                    value={formData.score}
                    onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveItem}>
                  {editingItem ? "Update" : "Create"} Issue/Risk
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
                placeholder="Search by title, owner, or mitigation..."
              />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[150px] ml-auto">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="issue">Issue</SelectItem>
                  <SelectItem value="risk">Risk</SelectItem>
                </SelectContent>
              </Select>

              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter by severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="mitigated">Mitigated</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>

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
                {typeFilter !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    Type: {typeFilter}
                    <button
                      onClick={() => setTypeFilter("all")}
                      className="ml-1 rounded-full hover:bg-muted"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {severityFilter !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    Severity: {severityFilter}
                    <button
                      onClick={() => setSeverityFilter("all")}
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
              </div>
            )}
          </div>

          {paginatedItems.length > 0 ? (
            <>
              <TableProvider columns={columns} data={paginatedItems}>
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

              {filteredItems.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={filteredItems.length}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
            </>
          ) : (
            <div className="py-12 text-center text-sm text-muted-foreground">
              {hasActiveFilters
                ? "No issues/risks found matching your criteria."
                : "No issues/risks available. Add your first issue or risk to get started."}
            </div>
          )}
        </div>
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the issue/risk.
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

