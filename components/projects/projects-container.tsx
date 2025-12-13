"use client";

import { useState, useMemo, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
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
import { LayoutGrid, TableIcon, Plus, Trash2, List, Loader2 } from "lucide-react";
import { SearchBar } from "./search-bar";
import { FilterBar, FilterStatus, FilterSector } from "./filter-bar";
import { Pagination } from "./pagination";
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
    ? Math.ceil((submissionDeadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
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

  // Get business by userId
  const business = useQuery(
    api.tenders.getBusinessByUserId,
    user?.id ? { userId: user.id } : "skip"
  );

  // Get tenders by businessId
  const rawTenders = useQuery(
    api.tenders.listTendersByBusiness,
    business?._id ? { businessId: business._id } : "skip"
  );

  // Map tenders to interface
  const tenders = useMemo(() => {
    if (!rawTenders) return [];
    return rawTenders
      .map(mapTenderToInterface)
      .filter((t): t is Tender => t !== null);
  }, [rawTenders]);

  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [trashView, setTrashView] = useState<"all" | "active" | "trashed">(
    "active"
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

  // Get unique sectors from tenders
  const availableSectors = useMemo(() => {
    const sectors = new Set(tenders.map((t) => t.sector));
    return Array.from(sectors).sort();
  }, [tenders]);

  // Filter and search tenders
  const filteredTenders = useMemo(() => {
    return tenders.filter((tender) => {
      // Trash view filter
      const matchesTrashView =
        trashView === "all" ||
        (trashView === "trashed" && tender.status === "Trashed") ||
        (trashView === "active" && tender.status !== "Trashed");

      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        tender.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tender.referenceCode
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        tender.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tender.procuringEntity
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      // Status filter (only if not filtering by trash view)
      const matchesStatus =
        trashView !== "all" ||
        statusFilter === "all" ||
        tender.status === statusFilter;

      // Sector filter
      const matchesSector =
        sectorFilter === "all" || tender.sector === sectorFilter;

      // Published date filter
      const publishedDate = new Date(tender.publishedDate);
      const matchesPublishedDate =
        (!publishedDateStart || publishedDate >= publishedDateStart) &&
        (!publishedDateEnd || publishedDate <= publishedDateEnd);

      // Deadline date filter
      const deadlineDate = new Date(tender.submissionDeadline);
      const matchesDeadlineDate =
        (!deadlineDateStart || deadlineDate >= deadlineDateStart) &&
        (!deadlineDateEnd || deadlineDate <= deadlineDateEnd);

      return (
        matchesTrashView &&
        matchesSearch &&
        matchesStatus &&
        matchesSector &&
        matchesPublishedDate &&
        matchesDeadlineDate
      );
    });
  }, [
    trashView,
    searchQuery,
    statusFilter,
    sectorFilter,
    publishedDateStart,
    publishedDateEnd,
    deadlineDateStart,
    deadlineDateEnd,
  ]);

  // Paginate tenders
  const paginatedTenders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return filteredTenders.slice(start, end);
  }, [filteredTenders, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredTenders.length / pageSize);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    trashView,
    searchQuery,
    statusFilter,
    sectorFilter,
    publishedDateStart,
    publishedDateEnd,
    deadlineDateStart,
    deadlineDateEnd,
  ]);

  // Selection handlers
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

  // Action handlers
  const handleView = (id: string) => {
    router.push(`/projects/${id}`);
  };

  const handleEdit = (id: string) => {
    router.push(`/projects/${id}?edit=true`);
  };

  const handleComplete = (id: string) => {
    console.log("Complete tender:", id);
    // Implement complete logic
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleDelete = (id: string) => {
    console.log("Delete tender:", id);
    // Implement delete logic
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  // Bulk action handlers
  const handleBulkDelete = () => {
    console.log("Bulk delete:", Array.from(selectedIds));
    // Implement bulk delete logic
    setSelectedIds(new Set());
  };

  const handleBulkArchive = () => {
    console.log("Bulk archive:", Array.from(selectedIds));
    // Implement bulk archive logic
    setSelectedIds(new Set());
  };

  const handleBulkComplete = () => {
    console.log("Bulk complete:", Array.from(selectedIds));
    // Implement bulk complete logic
    setSelectedIds(new Set());
  };

  const handleCreate = () => {
    console.log("Create new tender");
    setIsCreateDialogOpen(false);
    // Implement create logic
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
              variant={trashView === "active" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrashView("active")}
              className="rounded-r-none"
            >
              <List className="h-4 w-4 mr-2" />
              Active
            </Button>
            <Button
              variant={trashView === "trashed" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrashView("trashed")}
              className="rounded-none"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Trashed
            </Button>
            <Button
              variant={trashView === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrashView("all")}
              className="rounded-l-none"
            >
              All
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
          availableSectors={availableSectors}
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
          onArchive={handleBulkArchive}
          onComplete={handleBulkComplete}
          onClearSelection={() => setSelectedIds(new Set())}
        />

        {/* Content */}
        {rawTenders === undefined ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">Loading tenders...</span>
          </div>
        ) : viewMode === "cards" ? (
          <div className="space-y-4">
            {paginatedTenders.map((tender) => (
              <TenderCard
                key={tender.id}
                tender={tender}
                isSelected={selectedIds.has(tender.id)}
                onSelect={handleSelect}
                statusColors={statusColors}
                onView={handleView}
                onEdit={handleEdit}
                onComplete={handleComplete}
                onDelete={handleDelete}
              />
            ))}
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
                {paginatedTenders.map((tender) => (
                  <TenderTableRow
                    key={tender.id}
                    tender={tender}
                    isSelected={selectedIds.has(tender.id)}
                    onSelect={handleSelect}
                    statusColors={statusColors}
                    onView={handleView}
                    onEdit={handleEdit}
                    onComplete={handleComplete}
                    onDelete={handleDelete}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination */}
        {filteredTenders.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={filteredTenders.length}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
          />
        )}

        {filteredTenders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No tenders found matching your criteria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tenders;
