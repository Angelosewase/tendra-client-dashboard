"use client";

import { useState, useMemo, useEffect } from "react";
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
import { LayoutGrid, TableIcon, Plus, Trash2, List } from "lucide-react";
import { SearchBar } from "./search-bar";
import { FilterBar, FilterStatus, FilterSector } from "./filter-bar";
import { Pagination } from "./pagination";
import { BulkActionsBar } from "./bulk-actions-bar";
import { TenderCard, Tender } from "./tender-card";
import { TenderTableRow } from "./tender-table-row";
import { useRouter } from "next/navigation";

// Mock data - replace with actual data source
const mockTenders: Tender[] = [
  {
    id: "TND-2025-001",
    title: "Supply of IT Equipment",
    referenceCode: "RDB/PROC/2025/01",
    procuringEntity: "Rwanda Development Board",
    sector: "ICT / Supplies",
    publishedDate: "2025-10-25",
    submissionDeadline: "2025-11-20",
    daysLeft: 3,
    estimatedValue: 24000,
    currency: "USD",
    status: "Submitted",
    progress: 80,
    nextStep: "Upload financial statement",
    documentsCount: 2,
    requiredDocuments: ["Company Reg", "Tax Clearance"],
    notes: "Awaiting clarifications from RDB",
  },
  {
    id: "TND-2025-002",
    title: "Road Construction - Southern Province",
    referenceCode: "MININFRA/ROADS/2025/12",
    procuringEntity: "Ministry of Infrastructure",
    sector: "Construction / Infrastructure",
    publishedDate: "2025-10-15",
    submissionDeadline: "2025-11-30",
    daysLeft: 13,
    estimatedValue: 850000,
    currency: "USD",
    status: "Draft",
    progress: 45,
    nextStep: "Complete technical proposal",
    documentsCount: 1,
    requiredDocuments: [
      "Company Reg",
      "Tax Clearance",
      "VAT Certificate",
      "Insurance",
    ],
    notes: "Site visit scheduled for next week",
  },
  {
    id: "TND-2025-003",
    title: "Medical Supplies and Equipment",
    referenceCode: "MOH/PROC/2025/08",
    procuringEntity: "Ministry of Health",
    sector: "Healthcare / Supplies",
    publishedDate: "2025-09-20",
    submissionDeadline: "2025-10-28",
    daysLeft: -8,
    estimatedValue: 156000,
    currency: "USD",
    status: "Lost",
    progress: 100,
    nextStep: "",
    documentsCount: 4,
    requiredDocuments: [
      "Company Reg",
      "Tax Clearance",
      "VAT Certificate",
      "Product Certificates",
    ],
    notes: "Lost to competitor. Request feedback from procurement team.",
  },
  {
    id: "TND-2025-004",
    title: "Security Services for Government Buildings",
    referenceCode: "MINIJUST/SEC/2025/03",
    procuringEntity: "Ministry of Justice",
    sector: "Security / Services",
    publishedDate: "2025-10-30",
    submissionDeadline: "2025-12-15",
    daysLeft: 28,
    estimatedValue: 420000,
    currency: "RWF",
    status: "Draft",
    progress: 25,
    nextStep: "Upload company profile",
    documentsCount: 0,
    requiredDocuments: ["Company Reg", "Tax Clearance", "Security License"],
    notes: "",
  },
  {
    id: "TND-2025-005",
    title: "School Furniture Supply - Eastern Province",
    referenceCode: "MINEDUC/FURN/2025/15",
    procuringEntity: "Ministry of Education",
    sector: "Education / Supplies",
    publishedDate: "2025-10-10",
    submissionDeadline: "2025-11-15",
    daysLeft: -2,
    estimatedValue: 95000,
    currency: "USD",
    status: "Awarded",
    progress: 100,
    nextStep: "",
    documentsCount: 3,
    requiredDocuments: ["Company Reg", "Tax Clearance", "VAT Certificate"],
    notes: "Contract signed. Awaiting purchase order.",
  },
  {
    id: "TND-2025-006",
    title: "Software Development - Tax Management System",
    referenceCode: "RRA/ICT/2025/22",
    procuringEntity: "Rwanda Revenue Authority",
    sector: "ICT / Software",
    publishedDate: "2025-10-28",
    submissionDeadline: "2025-12-01",
    daysLeft: 14,
    estimatedValue: 580000,
    currency: "USD",
    status: "Submitted",
    progress: 90,
    nextStep: "Await technical evaluation",
    documentsCount: 5,
    requiredDocuments: [
      "Company Reg",
      "Tax Clearance",
      "VAT Certificate",
      "ISO Certificate",
      "Reference Letters",
    ],
    notes: "Technical presentation scheduled for Nov 25",
  },
  {
    id: "TND-2025-007",
    title: "Office Stationery Supply - Annual Contract",
    referenceCode: "MINALOC/STAT/2025/05",
    procuringEntity: "Ministry of Local Government",
    sector: "Office / Supplies",
    publishedDate: "2025-11-01",
    submissionDeadline: "2025-11-25",
    daysLeft: 8,
    estimatedValue: 32000,
    currency: "RWF",
    status: "Draft",
    progress: 60,
    nextStep: "Upload pricing schedule",
    documentsCount: 1,
    requiredDocuments: ["Company Reg", "Tax Clearance"],
    notes: "Framework contract for 2 years",
  },
  {
    id: "TND-2025-008",
    title: "Water Pipeline Installation",
    referenceCode: "WASAC/INFRA/2025/18",
    procuringEntity: "Water and Sanitation Corporation",
    sector: "Construction / Infrastructure",
    publishedDate: "2025-09-15",
    submissionDeadline: "2025-10-20",
    daysLeft: -27,
    estimatedValue: 1200000,
    currency: "USD",
    status: "Archived",
    progress: 100,
    nextStep: "",
    documentsCount: 4,
    requiredDocuments: [
      "Company Reg",
      "Tax Clearance",
      "VAT Certificate",
      "Engineering License",
    ],
    notes: "Archived - Did not submit due to capacity constraints",
  },
  {
    id: "TND-2025-009",
    title: "Agricultural Equipment Supply",
    referenceCode: "MINAGRI/EQUIP/2025/09",
    procuringEntity: "Ministry of Agriculture",
    sector: "Agriculture / Supplies",
    publishedDate: "2025-08-10",
    submissionDeadline: "2025-09-15",
    daysLeft: -45,
    estimatedValue: 125000,
    currency: "USD",
    status: "Trashed",
    progress: 30,
    nextStep: "",
    documentsCount: 1,
    requiredDocuments: ["Company Reg", "Tax Clearance", "Product Certificates"],
    notes: "Deleted by user - No longer pursuing this opportunity",
  },
];

const statusColors = {
  Draft: "bg-muted text-muted-foreground",
  Submitted: "bg-primary/10 text-primary",
  Awarded: "bg-green-500/10 text-green-700 dark:text-green-400",
  Lost: "bg-red-500/10 text-red-700 dark:text-red-400",
  Archived: "bg-muted text-muted-foreground",
  Trashed: "bg-red-500/20 text-red-700 dark:text-red-500",
};

const Tenders = () => {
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
  const router = useRouter();
  // Get unique sectors from tenders
  const availableSectors = useMemo(() => {
    const sectors = new Set(mockTenders.map((t) => t.sector));
    return Array.from(sectors).sort();
  }, []);

  // Filter and search tenders
  const filteredTenders = useMemo(() => {
    return mockTenders.filter((tender) => {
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
    console.log("View tender:", id);
    // Implement view logic
  };

  const handleEdit = (id: string) => {
    console.log("Edit tender:", id);
    // Implement edit logic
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
        {viewMode === "cards" ? (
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
