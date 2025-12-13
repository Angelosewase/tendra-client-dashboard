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
import { Plus, MoreVertical, Edit, Trash2, X } from "lucide-react";
import { format, startOfWeek, endOfWeek, isWithinInterval } from "date-fns";

export interface ActivityLogEntry {
  id: string;
  timestamp: Date;
  user: string;
  action: string;
  notes?: string;
  category?: "milestone" | "task" | "deliverable" | "communication" | "risk" | "other";
}

interface ActivityLogProps {
  activities?: ActivityLogEntry[];
}

const defaultActivities: ActivityLogEntry[] = [
  {
    id: "a1",
    timestamp: new Date(2024, 0, 15, 10, 30),
    user: "John Doe",
    action: "Completed milestone: Contract Signing",
    category: "milestone",
  },
  {
    id: "a2",
    timestamp: new Date(2024, 0, 16, 14, 20),
    user: "Jane Smith",
    action: "Updated task: Hire project team members",
    category: "task",
    notes: "Interviewed 3 candidates",
  },
  {
    id: "a3",
    timestamp: new Date(2024, 0, 17, 9, 15),
    user: "Bob Johnson",
    action: "Submitted deliverable: Project Inception Report",
    category: "deliverable",
  },
  {
    id: "a4",
    timestamp: new Date(2024, 0, 18, 11, 45),
    user: "Alice Brown",
    action: "Logged new risk: Potential weather disruption",
    category: "risk",
  },
  {
    id: "a5",
    timestamp: new Date(2024, 0, 19, 16, 0),
    user: "John Doe",
    action: "Client meeting: Quarterly review",
    category: "communication",
    notes: "Discussed Q1 progress and upcoming milestones",
  },
];

const getCategoryBadge = (category?: ActivityLogEntry["category"]) => {
  if (!category) return null;
  return (
    <Badge variant="outline" className="text-xs">
      {category}
    </Badge>
  );
};

const getWeeklyDigest = (activities: ActivityLogEntry[]) => {
  const now = new Date();
  const weekStart = startOfWeek(now);
  const weekEnd = endOfWeek(now);
  
  const thisWeekActivities = activities.filter((activity) =>
    isWithinInterval(activity.timestamp, { start: weekStart, end: weekEnd })
  );

  return {
    count: thisWeekActivities.length,
    summary: `This week: ${thisWeekActivities.length} activities logged`,
  };
};

export function ActivityLog({ activities: initialActivities = defaultActivities }: ActivityLogProps) {
  const [activities, setActivities] = useState<ActivityLogEntry[]>(initialActivities);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [userFilter, setUserFilter] = useState<string>("all");
  const [timestampStart, setTimestampStart] = useState<Date | undefined>();
  const [timestampEnd, setTimestampEnd] = useState<Date | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingActivity, setEditingActivity] = useState<ActivityLogEntry | null>(null);
  const [formData, setFormData] = useState({
    user: "",
    action: "",
    notes: "",
    category: "other" as ActivityLogEntry["category"],
    timestamp: "",
  });

  const weeklyDigest = getWeeklyDigest(activities);

  // Get unique users for filter
  const uniqueUsers = useMemo(() => {
    return Array.from(new Set(activities.map((a) => a.user))).sort();
  }, [activities]);

  // Filter activities
  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        activity.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (activity.notes && activity.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category filter
      const matchesCategory = categoryFilter === "all" || activity.category === categoryFilter;

      // User filter
      const matchesUser = userFilter === "all" || activity.user === userFilter;

      // Date range filter
      const activityDate = activity.timestamp;
      const matchesDateRange =
        (!timestampStart || activityDate >= timestampStart) &&
        (!timestampEnd || activityDate <= timestampEnd);

      return matchesSearch && matchesCategory && matchesUser && matchesDateRange;
    });
  }, [activities, searchQuery, categoryFilter, userFilter, timestampStart, timestampEnd]);

  // Paginate activities
  const totalPages = Math.ceil(filteredActivities.length / pageSize);
  const paginatedActivities = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredActivities.slice(startIndex, endIndex);
  }, [filteredActivities, currentPage, pageSize]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, userFilter, timestampStart, timestampEnd]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleAddActivity = () => {
    setEditingActivity(null);
    setFormData({
      user: "",
      action: "",
      notes: "",
      category: "other",
      timestamp: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    });
    setDialogOpen(true);
  };

  const handleEditActivity = (activity: ActivityLogEntry) => {
    setEditingActivity(activity);
    setFormData({
      user: activity.user,
      action: activity.action,
      notes: activity.notes || "",
      category: activity.category || "other",
      timestamp: format(activity.timestamp, "yyyy-MM-dd'T'HH:mm"),
    });
    setDialogOpen(true);
  };

  const handleDeleteActivity = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (deletingId) {
      setActivities(activities.filter((a) => a.id !== deletingId));
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const handleSaveActivity = () => {
    if (!formData.user || !formData.action || !formData.timestamp) {
      alert("Please fill in all required fields");
      return;
    }

    const activityData: ActivityLogEntry = {
      id: editingActivity?.id || `a${Date.now()}`,
      timestamp: new Date(formData.timestamp),
      user: formData.user,
      action: formData.action,
      notes: formData.notes || undefined,
      category: formData.category,
    };

    if (editingActivity) {
      setActivities(activities.map((a) => (a.id === editingActivity.id ? activityData : a)));
    } else {
      setActivities([...activities, activityData]);
    }

    setDialogOpen(false);
    setEditingActivity(null);
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setUserFilter("all");
    setTimestampStart(undefined);
    setTimestampEnd(undefined);
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    categoryFilter !== "all" ||
    userFilter !== "all" ||
    timestampStart !== undefined ||
    timestampEnd !== undefined;

  const columns: ColumnDef<ActivityLogEntry>[] = [
    {
      accessorKey: "timestamp",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Timestamp" />
      ),
      cell: ({ row }) => format(row.original.timestamp, "MMM d, yyyy HH:mm"),
    },
    {
      accessorKey: "user",
      header: "User",
      cell: ({ row }) => row.original.user,
    },
    {
      accessorKey: "action",
      header: "Action",
      cell: ({ row }) => {
        const entry = row.original;
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span>{entry.action}</span>
              {getCategoryBadge(entry.category)}
            </div>
            {entry.notes && (
              <p className="text-xs text-muted-foreground">{entry.notes}</p>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const activity = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEditActivity(activity)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDeleteActivity(activity.id)}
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
          <div className="flex items-center gap-2">
            <CardTitle>Internal Activity Log</CardTitle>
            <Badge variant="secondary">{weeklyDigest.summary}</Badge>
          </div>
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) {
                setEditingActivity(null);
                setFormData({
                  user: "",
                  action: "",
                  notes: "",
                  category: "other",
                  timestamp: "",
                });
              }
            }}
          >
            <Button
              onClick={handleAddActivity}
              size="sm"
              className="ml-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Activity
            </Button>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingActivity ? "Edit Activity" : "Add New Activity"}
                </DialogTitle>
                <DialogDescription>
                  {editingActivity
                    ? "Update the activity details below."
                    : "Fill in the details to log a new activity."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="user">
                      User <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="user"
                      placeholder="Enter user name"
                      value={formData.user}
                      onChange={(e) => setFormData({ ...formData, user: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        setFormData({ ...formData, category: value as ActivityLogEntry["category"] })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="milestone">Milestone</SelectItem>
                        <SelectItem value="task">Task</SelectItem>
                        <SelectItem value="deliverable">Deliverable</SelectItem>
                        <SelectItem value="communication">Communication</SelectItem>
                        <SelectItem value="risk">Risk</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="action">
                    Action <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="action"
                    placeholder="Enter action description"
                    value={formData.action}
                    onChange={(e) => setFormData({ ...formData, action: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Input
                    id="notes"
                    placeholder="Enter additional notes (optional)"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timestamp">
                    Timestamp <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="timestamp"
                    type="datetime-local"
                    value={formData.timestamp}
                    onChange={(e) => setFormData({ ...formData, timestamp: e.target.value })}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveActivity}>
                  {editingActivity ? "Update" : "Create"} Activity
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
                placeholder="Search by user, action, or notes..."
              />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[150px] ml-auto">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="milestone">Milestone</SelectItem>
                  <SelectItem value="task">Task</SelectItem>
                  <SelectItem value="deliverable">Deliverable</SelectItem>
                  <SelectItem value="communication">Communication</SelectItem>
                  <SelectItem value="risk">Risk</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>

              <Select value={userFilter} onValueChange={setUserFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter by user" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  {uniqueUsers.map((user) => (
                    <SelectItem key={user} value={user}>
                      {user}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <DateRangeFilter
                label="Timestamp"
                startDate={timestampStart}
                endDate={timestampEnd}
                onStartDateChange={setTimestampStart}
                onEndDateChange={setTimestampEnd}
                onClear={() => {
                  setTimestampStart(undefined);
                  setTimestampEnd(undefined);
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
                {categoryFilter !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    Category: {categoryFilter}
                    <button
                      onClick={() => setCategoryFilter("all")}
                      className="ml-1 rounded-full hover:bg-muted"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {userFilter !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    User: {userFilter}
                    <button
                      onClick={() => setUserFilter("all")}
                      className="ml-1 rounded-full hover:bg-muted"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {(timestampStart || timestampEnd) && (
                  <Badge variant="secondary" className="gap-1">
                    Date range
                    <button
                      onClick={() => {
                        setTimestampStart(undefined);
                        setTimestampEnd(undefined);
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

          {paginatedActivities.length > 0 ? (
            <>
              <TableProvider columns={columns} data={paginatedActivities}>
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

              {filteredActivities.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={filteredActivities.length}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
            </>
          ) : (
            <div className="py-12 text-center text-sm text-muted-foreground">
              {hasActiveFilters
                ? "No activities found matching your criteria."
                : "No activities available. Add your first activity to get started."}
            </div>
          )}
        </div>
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the activity log entry.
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

