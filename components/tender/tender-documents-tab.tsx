"use client";

import { useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { TenderTabProps } from "./types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SearchBar } from "@/components/projects/search-bar";
import { Pagination } from "@/components/projects/pagination";
import { DateRangeFilter } from "@/components/projects/date-range-filter";
import {
  Calendar,
  Download,
  Eye,
  FileArchive,
  FileSignature,
  FileSpreadsheet,
  FileText,
  LayoutGrid,
  List,
  MoreVertical,
  Plus,
  Receipt,
  TableIcon,
  Tag,
  Trash2,
  Undo2,
  X,
  XCircle,
} from "lucide-react";

type DocumentStatus = "Active" | "Trashed";

interface TenderDocument {
  id: string;
  name: string;
  type: string;
  format: string;
  sizeInBytes: number;
  status: DocumentStatus;
  uploadedAt: string;
  uploadedBy: string;
  version?: string;
  description?: string;
}

const initialDocuments: TenderDocument[] = [
  {
    id: "DOC-001",
    name: "Technical Proposal v1.2",
    type: "Proposal",
    format: "pdf",
    sizeInBytes: 3_280_512,
    status: "Active",
    uploadedAt: "2025-10-12T09:15:00Z",
    uploadedBy: "Alice Mukamana",
    version: "1.2",
    description: "Latest consolidated technical submission.",
  },
  {
    id: "DOC-002",
    name: "Financial Model",
    type: "Financials",
    format: "xlsx",
    sizeInBytes: 1_024_640,
    status: "Active",
    uploadedAt: "2025-10-19T14:42:00Z",
    uploadedBy: "David Uwase",
    version: "1.0",
  },
  {
    id: "DOC-003",
    name: "Bank Guarantee",
    type: "Compliance",
    format: "pdf",
    sizeInBytes: 2_456_320,
    status: "Active",
    uploadedAt: "2025-10-05T07:30:00Z",
    uploadedBy: "Grace Niyonsaba",
    description: "Signed bank guarantee from BK.",
  },
  {
    id: "DOC-004",
    name: "Tax Clearance Certificate",
    type: "Compliance",
    format: "pdf",
    sizeInBytes: 820_000,
    status: "Trashed",
    uploadedAt: "2025-09-30T16:05:00Z",
    uploadedBy: "Alice Mukamana",
    description: "Expired certificate, replaced by newer version.",
  },
  {
    id: "DOC-005",
    name: "Site Visit Notes",
    type: "Supporting",
    format: "docx",
    sizeInBytes: 512_000,
    status: "Active",
    uploadedAt: "2025-10-21T12:10:00Z",
    uploadedBy: "Jean-Claude Habimana",
  },
  {
    id: "DOC-006",
    name: "Receipt - Tender Purchase",
    type: "Receipt",
    format: "pdf",
    sizeInBytes: 210_432,
    status: "Active",
    uploadedAt: "2025-09-28T11:22:00Z",
    uploadedBy: "Finance Team",
  },
  {
    id: "DOC-007",
    name: "Signed NDA",
    type: "Legal",
    format: "pdf",
    sizeInBytes: 640_512,
    status: "Active",
    uploadedAt: "2025-08-18T08:45:00Z",
    uploadedBy: "Legal Team",
  },
  {
    id: "DOC-008",
    name: "Technical Drawings Pack",
    type: "Drawings",
    format: "zip",
    sizeInBytes: 12_540_928,
    status: "Active",
    uploadedAt: "2025-10-17T10:50:00Z",
    uploadedBy: "Engineering Team",
  },
  {
    id: "DOC-009",
    name: "Clarification Response 02",
    type: "Correspondence",
    format: "pdf",
    sizeInBytes: 456_120,
    status: "Trashed",
    uploadedAt: "2025-10-02T15:05:00Z",
    uploadedBy: "Project Office",
  },
  {
    id: "DOC-010",
    name: "Insurance Certificate",
    type: "Compliance",
    format: "pdf",
    sizeInBytes: 978_560,
    status: "Active",
    uploadedAt: "2025-10-23T06:55:00Z",
    uploadedBy: "Risk & Compliance",
  },
  {
    id: "DOC-011",
    name: "Team CV Pack",
    type: "Supporting",
    format: "pdf",
    sizeInBytes: 5_230_720,
    status: "Active",
    uploadedAt: "2025-10-15T18:25:00Z",
    uploadedBy: "HR Team",
  },
  {
    id: "DOC-012",
    name: "Project Execution Plan",
    type: "Proposal",
    format: "pptx",
    sizeInBytes: 4_560_000,
    status: "Active",
    uploadedAt: "2025-10-20T09:40:00Z",
    uploadedBy: "Project Delivery",
  },
];

const documentTypeConfig: Record<
  string,
  { icon: LucideIcon; badgeClass: string; accentClass: string }
> = {
  Proposal: {
    icon: FileSignature,
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    accentClass: "bg-blue-500/10 text-blue-500",
  },
  Financials: {
    icon: FileSpreadsheet,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    accentClass: "bg-emerald-500/10 text-emerald-500",
  },
  Compliance: {
    icon: FileArchive,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    accentClass: "bg-amber-500/10 text-amber-500",
  },
  Supporting: {
    icon: FileText,
    badgeClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    accentClass: "bg-purple-500/10 text-purple-500",
  },
  Receipt: {
    icon: Receipt,
    badgeClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
    accentClass: "bg-teal-500/10 text-teal-500",
  },
  Legal: {
    icon: FileSignature,
    badgeClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    accentClass: "bg-rose-500/10 text-rose-500",
  },
  Drawings: {
    icon: FileArchive,
    badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    accentClass: "bg-indigo-500/10 text-indigo-500",
  },
  Correspondence: {
    icon: FileText,
    badgeClass: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
    accentClass: "bg-slate-500/10 text-slate-500",
  },
};

function formatFileSize(sizeInBytes: number) {
  if (sizeInBytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(sizeInBytes) / Math.log(1024)),
    units.length - 1
  );
  const value = sizeInBytes / Math.pow(1024, index);
  return `${value.toFixed(value > 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

function formatUploadedDate(date: string) {
  return new Date(date).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TenderDocumentsTab({ tender }: TenderTabProps) {
  const [documents, setDocuments] = useState<TenderDocument[]>(initialDocuments);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [trashView, setTrashView] = useState<"active" | "trashed" | "all">(
    "active"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [uploadedDateStart, setUploadedDateStart] = useState<Date | undefined>();
  const [uploadedDateEnd, setUploadedDateEnd] = useState<Date | undefined>();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const availableTypes = useMemo(() => {
    const types = new Set(documents.map((doc) => doc.type));
    return Array.from(types).sort((a, b) => a.localeCompare(b));
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    const startBoundary = uploadedDateStart
      ? new Date(
          uploadedDateStart.getFullYear(),
          uploadedDateStart.getMonth(),
          uploadedDateStart.getDate(),
          0,
          0,
          0,
          0
        )
      : undefined;
    const endBoundary = uploadedDateEnd
      ? new Date(
          uploadedDateEnd.getFullYear(),
          uploadedDateEnd.getMonth(),
          uploadedDateEnd.getDate(),
          23,
          59,
          59,
          999
        )
      : undefined;
    const loweredQuery = searchQuery.trim().toLowerCase();

    return documents
      .filter((doc) => {
        const matchesTrashView =
          trashView === "all" ||
          (trashView === "active" && doc.status === "Active") ||
          (trashView === "trashed" && doc.status === "Trashed");

        const matchesSearch =
          loweredQuery.length === 0 ||
          doc.name.toLowerCase().includes(loweredQuery) ||
          doc.type.toLowerCase().includes(loweredQuery) ||
          doc.format.toLowerCase().includes(loweredQuery) ||
          doc.uploadedBy.toLowerCase().includes(loweredQuery);

        const matchesType =
          typeFilter === "all" || doc.type.toLowerCase() === typeFilter;

        const uploadedDate = new Date(doc.uploadedAt);
        const matchesDate =
          (!startBoundary || uploadedDate >= startBoundary) &&
          (!endBoundary || uploadedDate <= endBoundary);

        return (
          matchesTrashView && matchesSearch && matchesType && matchesDate
        );
      })
      .sort(
        (a, b) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
  }, [
    documents,
    searchQuery,
    trashView,
    typeFilter,
    uploadedDateStart,
    uploadedDateEnd,
  ]);

  const paginatedDocuments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return filteredDocuments.slice(start, end);
  }, [filteredDocuments, currentPage, pageSize]);

  const totalPages =
    filteredDocuments.length > 0
      ? Math.ceil(filteredDocuments.length / pageSize)
      : 1;

  const selectedDocuments = useMemo(
    () => documents.filter((doc) => selectedIds.has(doc.id)),
    [documents, selectedIds]
  );

  const hasSelectedActive = selectedDocuments.some(
    (doc) => doc.status === "Active"
  );
  const hasSelectedTrashed = selectedDocuments.some(
    (doc) => doc.status === "Trashed"
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, typeFilter, uploadedDateStart, uploadedDateEnd, trashView]);

  useEffect(() => {
    setSelectedIds((prev) => {
      const next = new Set<string>();
      filteredDocuments.forEach((doc) => {
        if (prev.has(doc.id)) {
          next.add(doc.id);
        }
      });
      return next;
    });
  }, [filteredDocuments]);

  const isAllSelected =
    paginatedDocuments.length > 0 &&
    paginatedDocuments.every((doc) => selectedIds.has(doc.id));

  const clearAllFilters = () => {
    setTypeFilter("all");
    setUploadedDateStart(undefined);
    setUploadedDateEnd(undefined);
  };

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
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginatedDocuments.forEach((doc) => next.add(doc.id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginatedDocuments.forEach((doc) => next.delete(doc.id));
        return next;
      });
    }
  };

  const handleMoveToTrash = (ids: string[]) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        ids.includes(doc.id) ? { ...doc, status: "Trashed" } : doc
      )
    );
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  };

  const handleRestore = (ids: string[]) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        ids.includes(doc.id) ? { ...doc, status: "Active" } : doc
      )
    );
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  };

  const handleDeletePermanently = (ids: string[]) => {
    setDocuments((prev) => prev.filter((doc) => !ids.includes(doc.id)));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  };

  const handlePageChange = (page: number) => {
    const safePage = Math.min(Math.max(page, 1), totalPages);
    setCurrentPage(safePage);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleUploadDocument = () => {
    console.log("Upload new document for tender:", tender.id);
  };

  const handlePreview = (id: string) => {
    console.log("Preview document:", id);
  };

  const handleDownload = (id: string) => {
    console.log("Download document:", id);
  };

  const hasActiveFilters =
    typeFilter !== "all" || uploadedDateStart !== undefined || uploadedDateEnd !== undefined;

  return (
    <div className="space-y-6 px-4 py-6 lg:px-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Tender documents</h2>
          <p className="text-sm text-muted-foreground">
            Manage supporting files for {tender.title}.
          </p>
        </div>
        <Button onClick={handleUploadDocument}>
          <Plus className="mr-2 h-4 w-4" />
          Upload Document
        </Button>
      </div>

      <div className="space-y-5 p-4 ">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center">
            <Button
              variant={viewMode === "cards" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("cards")}
              className="rounded-r-none"
            >
              <LayoutGrid className="mr-2 h-4 w-4" />
              Cards
            </Button>
            <Button
              variant={viewMode === "table" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("table")}
              className="rounded-l-none"
            >
              <TableIcon className="mr-2 h-4 w-4" />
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
              <List className="mr-2 h-4 w-4" />
              Active
            </Button>
            <Button
              variant={trashView === "trashed" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrashView("trashed")}
              className="rounded-none"
            >
              <Trash2 className="mr-2 h-4 w-4" />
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

        <div className="space-y-3">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by document name, type, format, or uploader..."
          />

          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={typeFilter}
              onValueChange={(value) => setTypeFilter(value)}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Document type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {availableTypes.map((type) => (
                  <SelectItem key={type} value={type.toLowerCase()}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <DateRangeFilter
              label="Date uploaded"
              startDate={uploadedDateStart}
              endDate={uploadedDateEnd}
              onStartDateChange={setUploadedDateStart}
              onEndDateChange={setUploadedDateEnd}
              onClear={() => {
                setUploadedDateStart(undefined);
                setUploadedDateEnd(undefined);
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
            <div className="flex flex-wrap items-center gap-2">
              {typeFilter !== "all" && (
                <Badge className="gap-1.5 pl-2 pr-1 py-1 text-xs font-normal">
                  <Tag className="h-3 w-3" />
                  {availableTypes.find(
                    (type) => type.toLowerCase() === typeFilter
                  ) ?? typeFilter}
                  <button
                    onClick={() => setTypeFilter("all")}
                    className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-background/80"
                    aria-label="Remove type filter"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {(uploadedDateStart || uploadedDateEnd) && (
                <Badge className="gap-1.5 pl-2 pr-1 py-1 text-xs font-normal">
                  <Calendar className="h-3 w-3" />
                  {uploadedDateStart && uploadedDateEnd
                    ? `${uploadedDateStart.toLocaleDateString()} - ${uploadedDateEnd.toLocaleDateString()}`
                    : uploadedDateStart
                    ? `From ${uploadedDateStart.toLocaleDateString()}`
                    : `Until ${uploadedDateEnd?.toLocaleDateString()}`}
                  <button
                    onClick={() => {
                      setUploadedDateStart(undefined);
                      setUploadedDateEnd(undefined);
                    }}
                    className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-background/80"
                    aria-label="Remove date filter"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
            </div>
          )}
        </div>

        {selectedIds.size > 0 && (
          <div className="flex flex-col gap-2 rounded-md border bg-muted/40 p-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Checkbox
                checked={isAllSelected}
                onCheckedChange={(checked) =>
                  handleSelectAll(Boolean(checked))
                }
              />
              {selectedIds.size}{" "}
              {selectedIds.size === 1 ? "document selected" : "documents selected"}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {hasSelectedActive && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleMoveToTrash(
                      selectedDocuments
                        .filter((doc) => doc.status === "Active")
                        .map((doc) => doc.id)
                    )
                  }
                  className="h-8"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Move to Trash
                </Button>
              )}
              {hasSelectedTrashed && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleRestore(
                      selectedDocuments
                        .filter((doc) => doc.status === "Trashed")
                        .map((doc) => doc.id)
                    )
                  }
                  className="h-8"
                >
                  <Undo2 className="mr-2 h-4 w-4" />
                  Restore
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  handleDeletePermanently(
                    selectedDocuments.map((doc) => doc.id)
                  )
                }
                className="h-8 border-destructive/40 text-destructive hover:bg-destructive/10"
              >
                <XCircle className="mr-2 h-4 w-4" />
                Delete permanently
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedIds(new Set())}
                className="h-8"
              >
                Clear selection
              </Button>
            </div>
          </div>
        )}

        {viewMode === "cards" ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {paginatedDocuments.map((doc) => {
              const config =
                documentTypeConfig[doc.type] ?? {
                  icon: FileText,
                  badgeClass: "bg-primary/10 text-primary",
                  accentClass: "bg-primary/10 text-primary",
                };
              const Icon = config.icon;

              return (
                <Card key={doc.id} className="h-full border shadow-sm">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                    <div className="flex gap-3">
                      <Checkbox
                        checked={selectedIds.has(doc.id)}
                        onCheckedChange={(checked) =>
                          handleSelect(doc.id, Boolean(checked))
                        }
                        className="mt-1"
                      />
                      <div className="space-y-1.5">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${config.accentClass}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold leading-tight text-foreground">
                            {doc.name}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <Badge className={config.badgeClass}>
                              {doc.type}
                            </Badge>
                            <span className="uppercase">{doc.format}</span>
                            {doc.version && (
                              <span className="font-medium text-foreground/80">
                                v{doc.version}
                              </span>
                            )}
                            {doc.status === "Trashed" && (
                              <Badge variant="outline" className="border-destructive/40 text-destructive">
                                Trashed
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem onClick={() => handlePreview(doc.id)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Preview
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownload(doc.id)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </DropdownMenuItem>
                        {doc.status === "Active" ? (
                          <DropdownMenuItem
                            onClick={() => handleMoveToTrash([doc.id])}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Move to Trash
                          </DropdownMenuItem>
                        ) : (
                          <>
                            <DropdownMenuItem onClick={() => handleRestore([doc.id])}>
                              <Undo2 className="mr-2 h-4 w-4" />
                              Restore
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeletePermanently([doc.id])}
                              className="text-destructive"
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Delete permanently
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    {doc.description && (
                      <p className="text-muted-foreground">{doc.description}</p>
                    )}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Uploaded by {doc.uploadedBy}</span>
                      <span>{formatFileSize(doc.sizeInBytes)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{formatUploadedDate(doc.uploadedAt)}</span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8"
                          onClick={() => handleDownload(doc.id)}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8"
                          onClick={() => handlePreview(doc.id)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Preview
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={(checked) =>
                        handleSelectAll(Boolean(checked))
                      }
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Uploaded by</TableHead>
                  <TableHead>Date uploaded</TableHead>
                  <TableHead className="w-32 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedDocuments.map((doc) => {
                  const config =
                    documentTypeConfig[doc.type] ?? {
                      icon: FileText,
                      badgeClass: "bg-primary/10 text-primary",
                      accentClass: "bg-primary/10 text-primary",
                    };
                  return (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.has(doc.id)}
                          onCheckedChange={(checked) =>
                            handleSelect(doc.id, Boolean(checked))
                          }
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="flex flex-col">
                          <span>{doc.name}</span>
                          {doc.description && (
                            <span className="text-xs text-muted-foreground">
                              {doc.description}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={config.badgeClass}>{doc.type}</Badge>
                      </TableCell>
                      <TableCell className="uppercase">{doc.format}</TableCell>
                      <TableCell>{formatFileSize(doc.sizeInBytes)}</TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {doc.uploadedBy}
                        </span>
                      </TableCell>
                      <TableCell>{formatUploadedDate(doc.uploadedAt)}</TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handlePreview(doc.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleDownload(doc.id)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          {doc.status === "Active" ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => handleMoveToTrash([doc.id])}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          ) : (
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleRestore([doc.id])}
                              >
                                <Undo2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive"
                                onClick={() =>
                                  handleDeletePermanently([doc.id])
                                }
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {filteredDocuments.length > 0 ? (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={filteredDocuments.length}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        ) : (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No documents found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}