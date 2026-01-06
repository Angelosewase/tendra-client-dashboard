"use client";

import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import {
  LayoutGrid,
  TableIcon,
  Plus,
  Trash2,
  List,
  Loader2,
  CheckCircle,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchBar } from "./search-bar";
import { FilterBar, FilterStatus, FilterSector } from "./filter-bar";
import { BulkActionsBar } from "./bulk-actions-bar";
import { TenderCard, Tender } from "./tender-card";
import { TenderTableRow } from "./tender-table-row";
import { useRouter } from "next/navigation";

// Helper function to map Convex tender to Tender interface
const mapTenderToInterface = (tender: any): Tender | null => {
  if (!tender) return null;

  // Calculate days left
  const submissionDeadline = tender.submissionDeadline
    ? new Date(tender.submissionDeadline)
    : null;
  const daysLeft = submissionDeadline
    ? Math.ceil(
        (submissionDeadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      )
    : 0;

  // Get required documents
  const requiredDocuments = tender.requiredDocuments
    ? tender.requiredDocuments.map((doc: any) => doc.name || doc)
    : [];

  // Format dates
  const publishedDate = tender.publishedDate
    ? new Date(tender.publishedDate).toISOString().split("T")[0]
    : new Date().toISOString().split("T")[0];
  const submissionDeadlineStr = submissionDeadline
    ? submissionDeadline.toISOString().split("T")[0]
    : new Date().toISOString().split("T")[0];

  // Use displayCode if available, otherwise use _id
  const id = tender.displayCode || tender._id;

  return {
    id: id as string,
    title: tender.tenderTitle || "Untitled Tender",
    referenceCode: tender.referenceCode || "",
    procuringEntity: tender.procuringEntity || "Unknown Entity",
    sector: tender.category || "General",
    publishedDate,
    submissionDeadline: submissionDeadlineStr,
    daysLeft,
    estimatedValue: tender.estimatedValue || 0,
    currency: tender.currency || "USD",
    status: tender.status
      ? tender.status.charAt(0).toUpperCase() + tender.status.slice(1)
      : "Draft",
    progress: 0, // Progress field removed, default to 0
    nextStep: tender.nextStep || undefined,
    documentsCount: 0, // Will be calculated when documents are available
    requiredDocuments,
    notes: tender.internalNotes || undefined,
  };
};

const statusColors = {
  Draft: "bg-muted text-muted-foreground",
  Submitted: "bg-primary/10 text-primary",
  Awarded: "bg-green-500/10 text-green-700 dark:text-green-400",
  Lost: "bg-red-500/10 text-red-700 dark:text-red-400",
  Archived: "bg-muted text-muted-foreground",
  Trashed: "bg-red-500/20 text-red-700 dark:text-red-500",
};

const Tenders = () => {
  const { user } = useAuthContext();
  const router = useRouter();

  // Mutations
  const deleteTender = useMutation(api.tenders.deleteTender);
  const trashTender = useMutation(api.tenders.trashTender);
  const restoreTender = useMutation(api.tenders.restoreTender);
  const bulkDeleteTenders = useMutation(api.tenders.bulkDeleteTenders);
  const bulkTrashTenders = useMutation(api.tenders.bulkTrashTenders);
  const bulkRestoreTenders = useMutation(api.tenders.bulkRestoreTenders);

  // Get business by userId
  const business = useQuery(
    api.tenders.getBusinessByUserId,
    user?.id ? { userId: user.id } : "skip"
  );

  // State declarations
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [trashView, setTrashView] = useState<"all" | "active" | "trashed">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [sectorFilter, setSectorFilter] = useState<FilterSector>("all");
  const [publishedDateStart, setPublishedDateStart] = useState<
    Date | undefined
  >();
  const [publishedDateEnd, setPublishedDateEnd] = useState<Date | undefined>();
  const [deadlineDateStart, setDeadlineDateStart] = useState<
    Date | undefined
  >();
  const [deadlineDateEnd, setDeadlineDateEnd] = useState<Date | undefined>();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [trashDialogOpen, setTrashDialogOpen] = useState(false);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [bulkTrashDialogOpen, setBulkTrashDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [bulkRestoreDialogOpen, setBulkRestoreDialogOpen] = useState(false);
  const [actionTenderId, setActionTenderId] = useState<string | null>(null);

  // Pagination state - track cursor history for navigation
  const [paginationCursor, setPaginationCursor] = useState<string | null>(null);
  const [cursorHistory, setCursorHistory] = useState<string[]>([]);

  // Get paginated tenders with filters
  const tendersResult = useQuery(
    api.tenders.listTendersPaginated,
    business?._id
      ? {
          businessId: business._id,
          paginationOpts: {
            numItems: pageSize,
            cursor: paginationCursor,
          },
          trashView,
          statusFilter: statusFilter !== "all" ? statusFilter : undefined,
          sectorFilter: sectorFilter !== "all" ? sectorFilter : undefined,
          searchQuery: searchQuery || undefined,
          publishedDateStart: publishedDateStart
            ? publishedDateStart.getTime()
            : undefined,
          publishedDateEnd: publishedDateEnd
            ? publishedDateEnd.getTime()
            : undefined,
          deadlineDateStart: deadlineDateStart
            ? deadlineDateStart.getTime()
            : undefined,
          deadlineDateEnd: deadlineDateEnd
            ? deadlineDateEnd.getTime()
            : undefined,
        }
      : "skip"
  );

  // Map tenders to interface
  const tenders = useMemo(() => {
    if (!tendersResult?.page) return [];
    return tendersResult.page
      .map(mapTenderToInterface)
      .filter((t): t is Tender => t !== null);
  }, [tendersResult]);

  // Helper function to get _id from tender id (displayCode or _id)
  const getTenderId = (tenderId: string): Id<"tenders"> | null => {
    if (!tendersResult?.page) return null;
    // First try to find by displayCode
    const tenderByDisplayCode = tendersResult.page.find(
      (t) => t.displayCode === tenderId
    );
    if (tenderByDisplayCode) {
      return tenderByDisplayCode._id;
    }
    // Then try to find by _id
    const tenderById = tendersResult.page.find((t) => t._id === tenderId);
    if (tenderById) {
      return tenderById._id;
    }
    return null;
  };

  // Get all tenders for ID lookup (we'll need this for actions)
  const allRawTenders = useQuery(
    api.tenders.listTendersByBusiness,
    business?._id ? { businessId: business._id } : "skip"
  );

  // Helper to get _id from all tenders (for actions on tenders not in current page)
  const getTenderIdFromAll = (tenderId: string): Id<"tenders"> | null => {
    if (!allRawTenders) return null;
    const tenderByDisplayCode = allRawTenders.find(
      (t) => t.displayCode === tenderId
    );
    if (tenderByDisplayCode) {
      return tenderByDisplayCode._id;
    }
    const tenderById = allRawTenders.find((t) => t._id === tenderId);
    if (tenderById) {
      return tenderById._id;
    }
    return null;
  };

  // Get unique sectors from all tenders (for filter dropdown)
  const availableSectors = useQuery(
    api.tenders.listTendersByBusiness,
    business?._id ? { businessId: business._id } : "skip"
  );

  const availableSectorsList = useMemo(() => {
    if (!availableSectors) return [];
    const sectors = new Set(
      availableSectors.map((t) => t.category).filter((c): c is string => !!c)
    );
    return Array.from(sectors).sort();
  }, [availableSectors]);

  // Use tenders directly from paginated query (already filtered)
  const paginatedTenders = tenders;

  // Reset pagination cursor when filters change
  useEffect(() => {
    setPaginationCursor(null);
    setCurrentPage(1);
    setCursorHistory([]);
  }, [
    trashView,
    searchQuery,
    statusFilter,
    sectorFilter,
    publishedDateStart,
    publishedDateEnd,
    deadlineDateStart,
    deadlineDateEnd,
    pageSize,
  ]);

  useEffect(() => {
    const activeStatuses = ["Draft", "Submitted", "Awarded", "Won"];
    if (
      trashView === "active" &&
      statusFilter !== "all" &&
      !activeStatuses.includes(statusFilter)
    ) {
      setStatusFilter("all");
    }
  }, [trashView, statusFilter]);

  const handleSelect = (id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedIds(new Set(paginatedTenders.map((t) => t.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const isAllSelected =
    paginatedTenders.length > 0 &&
    paginatedTenders.every((t) => selectedIds.has(t.id));

  const handleView = (id: string) => {
    router.push(`/projects/${id}`);
  };

  const handleEdit = (id: string) => {
    router.push(`/projects/${id}?edit=true`);
  };

  const handleComplete = (id: string) => {
    console.log("Complete tender:", id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleDelete = (id: string) => {
    setActionTenderId(id);
    setDeleteDialogOpen(true);
  };

  const handleTrash = (id: string) => {
    setActionTenderId(id);
    setTrashDialogOpen(true);
  };

  const handleRestore = (id: string) => {
    setActionTenderId(id);
    setRestoreDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (actionTenderId && user?.id) {
      const tenderId = getTenderIdFromAll(actionTenderId);
      if (tenderId) {
        try {
          await deleteTender({ id: tenderId, userId: user.id });
          setSelectedIds((prev) => {
            const next = new Set(prev);
            next.delete(actionTenderId);
            return next;
          });
        } catch (error) {
          console.error("Failed to delete tender:", error);
        }
      }
    }
    setDeleteDialogOpen(false);
    setActionTenderId(null);
  };

  const confirmTrash = async () => {
    if (actionTenderId && user?.id) {
      const tenderId = getTenderIdFromAll(actionTenderId);
      if (tenderId) {
        try {
          await trashTender({ id: tenderId, userId: user.id });
          setSelectedIds((prev) => {
            const next = new Set(prev);
            next.delete(actionTenderId);
            return next;
          });
        } catch (error) {
          console.error("Failed to trash tender:", error);
        }
      }
    }
    setTrashDialogOpen(false);
    setActionTenderId(null);
  };

  const confirmRestore = async () => {
    if (actionTenderId && user?.id) {
      const tenderId = getTenderIdFromAll(actionTenderId);
      if (tenderId) {
        try {
          await restoreTender({ id: tenderId, userId: user.id });
          setSelectedIds((prev) => {
            const next = new Set(prev);
            next.delete(actionTenderId);
            return next;
          });
        } catch (error) {
          console.error("Failed to restore tender:", error);
        }
      }
    }
    setRestoreDialogOpen(false);
    setActionTenderId(null);
  };

  const handleBulkDelete = () => {
    if (selectedIds.size > 0) {
      setBulkDeleteDialogOpen(true);
    }
  };

  const handleBulkTrash = () => {
    if (selectedIds.size > 0) {
      setBulkTrashDialogOpen(true);
    }
  };

  const handleBulkRestore = () => {
    if (selectedIds.size > 0) {
      setBulkRestoreDialogOpen(true);
    }
  };

  const confirmBulkDelete = async () => {
    if (selectedIds.size > 0 && user?.id) {
      const tenderIds = Array.from(selectedIds)
        .map((id) => getTenderIdFromAll(id))
        .filter((id): id is Id<"tenders"> => id !== null);

      if (tenderIds.length > 0) {
        try {
          await bulkDeleteTenders({ ids: tenderIds, userId: user.id });
          setSelectedIds(new Set());
        } catch (error) {
          console.error("Failed to bulk delete tenders:", error);
        }
      }
    }
    setBulkDeleteDialogOpen(false);
  };

  const confirmBulkTrash = async () => {
    if (selectedIds.size > 0 && user?.id) {
      const tenderIds = Array.from(selectedIds)
        .map((id) => getTenderIdFromAll(id))
        .filter((id): id is Id<"tenders"> => id !== null);

      if (tenderIds.length > 0) {
        try {
          await bulkTrashTenders({ ids: tenderIds, userId: user.id });
          setSelectedIds(new Set());
        } catch (error) {
          console.error("Failed to bulk trash tenders:", error);
        }
      }
    }
    setBulkTrashDialogOpen(false);
  };

  const confirmBulkRestore = async () => {
    if (selectedIds.size > 0 && user?.id) {
      const tenderIds = Array.from(selectedIds)
        .map((id) => getTenderIdFromAll(id))
        .filter((id): id is Id<"tenders"> => id !== null);

      if (tenderIds.length > 0) {
        try {
          await bulkRestoreTenders({ ids: tenderIds, userId: user.id });
          setSelectedIds(new Set());
        } catch (error) {
          console.error("Failed to bulk restore tenders:", error);
        }
      }
    }
    setBulkRestoreDialogOpen(false);
  };

  const handleBulkComplete = () => {
    console.log("Bulk complete:", Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  function handleCreateNewTender() {
    router.push("/projects/create");
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl mx-auto p-6 space-y-4">
        <div className="w-full flex justify-between">
          <h1 className="text-2xl font-bold">My tenders</h1>
          <Button className="" onClick={handleCreateNewTender}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Tender
          </Button>
        </div>
        {/* Header with view toggle and create button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center ">
            <Button
              variant={viewMode === "cards" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("cards")}
              className="rounded-r-none"
            >
              <LayoutGrid className="h-4 w-4 mr-2" />
              Cards
            </Button>
            <Button
              variant={viewMode === "table" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("table")}
              className="rounded-l-none"
            >
              <TableIcon className="h-4 w-4 mr-2" />
              Table
            </Button>
          </div>
          <div className="flex items-center">
            <Button
              variant={trashView === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrashView("all")}
              className="rounded-r-none"
            >
              <List className="h-4 w-4 mr-2" />
              All
            </Button>
            <Button
              variant={trashView === "active" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrashView("active")}
              className="rounded-none"
            >
              <CheckCircle  className="h-4 w-4 mr-2" />
              Active
            </Button>
            <Button
              variant={trashView === "trashed" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrashView("trashed")}
              className="rounded-l-none"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Trashed
            </Button>
          </div>
        </div>

        {/* Search */}
        <div>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by title, reference code, ID, or entity..."
          />
        </div>

        {/* Filters */}
        <FilterBar
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          sectorFilter={sectorFilter}
          onSectorChange={setSectorFilter}
          availableSectors={availableSectorsList}
          publishedDateStart={publishedDateStart}
          publishedDateEnd={publishedDateEnd}
          onPublishedDateStartChange={setPublishedDateStart}
          onPublishedDateEndChange={setPublishedDateEnd}
          deadlineDateStart={deadlineDateStart}
          deadlineDateEnd={deadlineDateEnd}
          onDeadlineDateStartChange={setDeadlineDateStart}
          onDeadlineDateEndChange={setDeadlineDateEnd}
        />

        {/* Bulk Actions Bar */}
        <BulkActionsBar
          selectedCount={selectedIds.size}
          onDelete={handleBulkDelete}
          onArchive={handleBulkTrash}
          onRestore={handleBulkRestore}
          onComplete={handleBulkComplete}
          onClearSelection={() => setSelectedIds(new Set())}
          showRestore={trashView === "trashed"}
        />

        {/* Content */}
        {business === undefined || tendersResult === undefined ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">
              Loading tenders...
            </span>
          </div>
        ) : (
          <>
            {viewMode === "cards" ? (
              <div className="space-y-4">
                {paginatedTenders.length > 0 ? (
                  paginatedTenders.map((tender) => (
                    <TenderCard
                      key={tender.id}
                      tender={tender}
                      isSelected={selectedIds.has(tender.id)}
                      onSelect={handleSelect}
                      statusColors={statusColors}
                      onView={handleView}
                      onEdit={handleEdit}
                      onComplete={handleComplete}
                      onDelete={(id) => {
                        // Check if tender is trashed, if so use delete, otherwise use trash
                        const tender = paginatedTenders.find(
                          (t) => t.id === id
                        );
                        if (tender?.status === "Trashed") {
                          handleDelete(id);
                        } else {
                          handleTrash(id);
                        }
                      }}
                      onRestore={
                        trashView === "trashed" ? handleRestore : undefined
                      }
                    />
                  ))
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      No tenders found matching your criteria.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={isAllSelected}
                          onCheckedChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Tender</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Entity</TableHead>
                      <TableHead>Deadline</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Documents</TableHead>
                      <TableHead className="w-12">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedTenders.length > 0 ? (
                      paginatedTenders.map((tender) => (
                        <TenderTableRow
                          key={tender.id}
                          tender={tender}
                          isSelected={selectedIds.has(tender.id)}
                          onSelect={handleSelect}
                          statusColors={statusColors}
                          onView={handleView}
                          onEdit={handleEdit}
                          onComplete={handleComplete}
                          onDelete={(id) => {
                            // Check if tender is trashed, if so use delete, otherwise use trash
                            const tender = paginatedTenders.find(
                              (t) => t.id === id
                            );
                            if (tender?.status === "Trashed") {
                              handleDelete(id);
                            } else {
                              handleTrash(id);
                            }
                          }}
                          onRestore={
                            trashView === "trashed" ? handleRestore : undefined
                          }
                        />
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-12">
                          <p className="text-muted-foreground">
                            No tenders found matching your criteria.
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pagination */}
            {paginatedTenders.length > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (currentPage > 1) {
                        const newPage = currentPage - 1;
                        setCurrentPage(newPage);
                        // Get cursor from history (previous page's cursor)
                        const prevCursor =
                          newPage > 1 ? cursorHistory[newPage - 2] : null;
                        setPaginationCursor(prevCursor);
                        // Remove future cursors from history
                        setCursorHistory(cursorHistory.slice(0, newPage - 1));
                      }
                    }}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (
                        tendersResult &&
                        !tendersResult.isDone &&
                        tendersResult.continueCursor
                      ) {
                        const newPage = currentPage + 1;
                        setCurrentPage(newPage);
                        // Save current cursor to history
                        setCursorHistory([
                          ...cursorHistory,
                          paginationCursor || "0",
                        ]);
                        setPaginationCursor(tendersResult.continueCursor);
                      }
                    }}
                    disabled={
                      !tendersResult ||
                      tendersResult.isDone ||
                      !tendersResult.continueCursor
                    }
                  >
                    Next
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={pageSize.toString()}
                    onValueChange={(value) => {
                      setPageSize(Number(value));
                      setCurrentPage(1);
                      setPaginationCursor(null);
                      setCursorHistory([]);
                    }}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 per page</SelectItem>
                      <SelectItem value="10">10 per page</SelectItem>
                      <SelectItem value="20">20 per page</SelectItem>
                      <SelectItem value="50">50 per page</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </>
        )}

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Tender</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to permanently delete this tender? This
                action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Trash Confirmation Dialog */}
        <AlertDialog open={trashDialogOpen} onOpenChange={setTrashDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Move to Trash</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to move this tender to trash? You can
                restore it later if needed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmTrash}>
                Move to Trash
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Bulk Delete Confirmation Dialog */}
        <AlertDialog
          open={bulkDeleteDialogOpen}
          onOpenChange={setBulkDeleteDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Delete {selectedIds.size} Tender(s)
              </AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to permanently delete {selectedIds.size}{" "}
                selected tender(s)? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmBulkDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete {selectedIds.size} Tender(s)
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Bulk Trash Confirmation Dialog */}
        <AlertDialog
          open={bulkTrashDialogOpen}
          onOpenChange={setBulkTrashDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Move {selectedIds.size} Tender(s) to Trash
              </AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to move {selectedIds.size} selected
                tender(s) to trash? You can restore them later if needed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmBulkTrash}>
                Move to Trash
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Restore Confirmation Dialog */}
        <AlertDialog
          open={restoreDialogOpen}
          onOpenChange={setRestoreDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Restore Tender</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to restore this tender? It will be moved
                back to Draft status.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmRestore}>
                Restore
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Bulk Restore Confirmation Dialog */}
        <AlertDialog
          open={bulkRestoreDialogOpen}
          onOpenChange={setBulkRestoreDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Restore {selectedIds.size} Tender(s)
              </AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to restore {selectedIds.size} selected
                tender(s)? They will be moved back to Draft status.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmBulkRestore}>
                Restore {selectedIds.size} Tender(s)
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default Tenders;
