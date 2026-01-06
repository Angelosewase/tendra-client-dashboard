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
  Loader2,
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
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useAuthContext } from "@/contexts/auth-context";
import { FileUploadDialog } from "./file-upload-dialog";
import { ConfirmationDialog } from "./confirmation-dialog";
import filesService from "@/services/files.service";
import { toast } from "react-toastify";

interface TenderDocument {
  _id: Id<"files">;
  name: string;
  type: string;
  format: string;
  sizeInBytes: number;
  isTrashed: boolean;
  uploadedAt: number;
  uploadedBy: string;
  version?: string;
  description?: string;
  externalFileId: string;
}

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

export default function TenderDocumentsTab({
  tender,
  tenderId,
}: TenderTabProps) {
  const { user } = useAuthContext();
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [trashView, setTrashView] = useState<"active" | "trashed" | "all">(
    "active"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [uploadedDateStart, setUploadedDateStart] = useState<
    Date | undefined
  >();
  const [uploadedDateEnd, setUploadedDateEnd] = useState<Date | undefined>();
  const [selectedIds, setSelectedIds] = useState<Set<Id<"files">>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState<Set<Id<"files">>>(
    new Set()
  );

  // Confirmation dialog state
  const [confirmationDialog, setConfirmationDialog] = useState<{
    open: boolean;
    type: "delete" | "trash" | null;
    ids: Id<"files">[];
    isLoading: boolean;
  }>({
    open: false,
    type: null,
    ids: [],
    isLoading: false,
  });

  // Get business ID
  const business = useQuery(
    api.tenders.getBusinessByUserId,
    user?.id ? { userId: user.id } : "skip"
  );

  // Get files from Convex
  const filesData = useQuery(
    api.files.listFiles,
    tenderId
      ? {
          tenderId: tenderId as Id<"tenders">,
          trashView,
          typeFilter: typeFilter !== "all" ? typeFilter : undefined,
          searchQuery: searchQuery || undefined,
          uploadedDateStart: uploadedDateStart?.getTime(),
          uploadedDateEnd: uploadedDateEnd?.getTime(),
          paginationOpts: {
            numItems: pageSize,
            cursor:
              currentPage > 1
                ? ((currentPage - 1) * pageSize).toString()
                : null,
          },
        }
      : "skip"
  );

  // Get available types
  const availableTypesData = useQuery(
    api.files.getAvailableTypes,
    tenderId ? { tenderId: tenderId as Id<"tenders"> } : "skip"
  );

  // Mutations
  const trashFile = useMutation(api.files.trashFile);
  const restoreFile = useMutation(api.files.restoreFile);
  const deleteFile = useMutation(api.files.deleteFile);
  const bulkTrashFiles = useMutation(api.files.bulkTrashFiles);
  const bulkRestoreFiles = useMutation(api.files.bulkRestoreFiles);
  const bulkDeleteFiles = useMutation(api.files.bulkDeleteFiles);

  const documents: TenderDocument[] = useMemo(() => {
    if (!filesData?.page) return [];
    return filesData.page.map((file) => ({
      _id: file._id,
      name: file.name,
      type: file.type,
      format: file.format,
      sizeInBytes: file.sizeInBytes,
      isTrashed: file.isTrashed,
      uploadedAt: file.uploadedAt,
      uploadedBy: file.uploadedBy,
      version: file.version,
      description: file.description,
      externalFileId: file.externalFileId,
    }));
  }, [filesData]);

  const availableTypes = useMemo(() => {
    return availableTypesData || [];
  }, [availableTypesData]);

  const paginatedDocuments = documents;
  const totalPages = filesData
    ? Math.ceil(
        (filesData.page.length + (currentPage - 1) * pageSize) / pageSize
      )
    : 1;
  const hasMorePages = filesData ? !filesData.isDone : false;

  const selectedDocuments = useMemo(
    () => documents.filter((doc) => selectedIds.has(doc._id)),
    [documents, selectedIds]
  );

  const hasSelectedActive = selectedDocuments.some((doc) => !doc.isTrashed);
  const hasSelectedTrashed = selectedDocuments.some((doc) => doc.isTrashed);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, typeFilter, uploadedDateStart, uploadedDateEnd, trashView]);

  useEffect(() => {
    setSelectedIds((prev) => {
      const next = new Set<Id<"files">>();
      documents.forEach((doc) => {
        if (prev.has(doc._id)) {
          next.add(doc._id);
        }
      });
      return next;
    });
  }, [documents]);

  const isAllSelected =
    paginatedDocuments.length > 0 &&
    paginatedDocuments.every((doc) => selectedIds.has(doc._id));

  const clearAllFilters = () => {
    setTypeFilter("all");
    setUploadedDateStart(undefined);
    setUploadedDateEnd(undefined);
  };

  const handleSelect = (id: Id<"files">, selected: boolean) => {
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
        paginatedDocuments.forEach((doc) => next.add(doc._id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginatedDocuments.forEach((doc) => next.delete(doc._id));
        return next;
      });
    }
  };

  const handleMoveToTrash = async (ids: Id<"files">[]) => {
    if (!user?.id) return;
    setConfirmationDialog({
      open: true,
      type: "trash",
      ids,
      isLoading: false,
    });
  };

  const confirmMoveToTrash = async () => {
    if (!user?.id) return;
    setConfirmationDialog((prev) => ({ ...prev, isLoading: true }));
    try {
      const ids = confirmationDialog.ids;
      if (ids.length === 1) {
        await trashFile({ fileId: ids[0], userId: user.id });
      } else {
        await bulkTrashFiles({ fileIds: ids, userId: user.id });
      }
      setSelectedIds(new Set());
      toast.success(`${ids.length} file(s) moved to trash`);
    } catch (error) {
      toast.error("Failed to move file(s) to trash");
    } finally {
      setConfirmationDialog({
        open: false,
        type: null,
        ids: [],
        isLoading: false,
      });
    }
  };

  const handleRestore = async (ids: Id<"files">[]) => {
    if (!user?.id) return;
    try {
      if (ids.length === 1) {
        await restoreFile({ fileId: ids[0], userId: user.id });
      } else {
        await bulkRestoreFiles({ fileIds: ids, userId: user.id });
      }
      setSelectedIds(new Set());
      toast.success(`${ids.length} file(s) restored`);
    } catch (error) {
      toast.error("Failed to restore file(s)");
    }
  };

  const handleDeletePermanently = async (ids: Id<"files">[]) => {
    if (!user?.id) return;
    setConfirmationDialog({
      open: true,
      type: "delete",
      ids,
      isLoading: false,
    });
  };

  const confirmDeletePermanently = async () => {
    if (!user?.id) return;
    setConfirmationDialog((prev) => ({ ...prev, isLoading: true }));
    try {
      const ids = confirmationDialog.ids;
      // Delete from external service first
      for (const id of ids) {
        const doc = documents.find((d) => d._id === id);
        if (doc) {
          try {
            await filesService.deleteFile(doc.externalFileId);
          } catch (error) {
            console.error(
              "Failed to delete file from external service:",
              error
            );
          }
        }
      }
      // Delete from Convex
      if (ids.length === 1) {
        await deleteFile({ fileId: ids[0], userId: user.id });
      } else {
        await bulkDeleteFiles({ fileIds: ids, userId: user.id });
      }
      setSelectedIds(new Set());
      toast.success(`${ids.length} file(s) deleted permanently`);
    } catch (error) {
      toast.error("Failed to delete file(s)");
    } finally {
      setConfirmationDialog({
        open: false,
        type: null,
        ids: [],
        isLoading: false,
      });
    }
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
    setUploadDialogOpen(true);
  };

  const handlePreview = async (doc: TenderDocument) => {
    try {
      setIsDownloading((prev) => new Set(prev).add(doc._id));
      const presignedUrl = await filesService.getPresignedUrl({
        fileId: doc.externalFileId,
        operation: "GET",
        expiresIn: 3600,
      });
      window.open(presignedUrl.url, "_blank");
    } catch (error) {
      toast.error("Failed to preview file");
    } finally {
      setIsDownloading((prev) => {
        const next = new Set(prev);
        next.delete(doc._id);
        return next;
      });
    }
  };

  const handleDownload = async (doc: TenderDocument) => {
    try {
      setIsDownloading((prev) => new Set(prev).add(doc._id));
      const blob = await filesService.downloadFile(doc.externalFileId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("File downloaded successfully");
    } catch (error) {
      toast.error("Failed to download file");
    } finally {
      setIsDownloading((prev) => {
        const next = new Set(prev);
        next.delete(doc._id);
        return next;
      });
    }
  };

  const hasActiveFilters =
    typeFilter !== "all" ||
    uploadedDateStart !== undefined ||
    uploadedDateEnd !== undefined;

  // Only show full-page loader if there's no tenderId (initial state)
  if (!tenderId) {
    return (
      <div className="p-4 md:p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Determine if we're loading (only on initial load, not when filters change)
  const isLoading = filesData === undefined;

  return (
    <div className="space-y-6 px-4 py-6 lg:px-6">
      <FileUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        tenderId={tenderId as Id<"tenders">}
        onUploadComplete={() => {
          setCurrentPage(1);
        }}
      />

      {/* Confirmation Dialog for Delete */}
      {confirmationDialog.type === "delete" && (
        <ConfirmationDialog
          open={confirmationDialog.open}
          onOpenChange={(open) =>
            setConfirmationDialog((prev) => ({ ...prev, open }))
          }
          title="Delete Files Permanently"
          description={
            confirmationDialog.ids.length === 1
              ? "Are you sure you want to permanently delete this file? This action cannot be undone and the file will be removed from both the system and storage."
              : `Are you sure you want to permanently delete ${confirmationDialog.ids.length} files? This action cannot be undone and the files will be removed from both the system and storage.`
          }
          confirmText="Delete Permanently"
          cancelText="Cancel"
          variant="destructive"
          onConfirm={confirmDeletePermanently}
          isLoading={confirmationDialog.isLoading}
        />
      )}

      {/* Confirmation Dialog for Trash */}
      {confirmationDialog.type === "trash" && (
        <ConfirmationDialog
          open={confirmationDialog.open}
          onOpenChange={(open) =>
            setConfirmationDialog((prev) => ({ ...prev, open }))
          }
          title="Move Files to Trash"
          description={
            confirmationDialog.ids.length === 1
              ? "Are you sure you want to move this file to trash? You can restore it later if needed."
              : `Are you sure you want to move ${confirmationDialog.ids.length} files to trash? You can restore them later if needed.`
          }
          confirmText="Move to Trash"
          cancelText="Cancel"
          variant="default"
          onConfirm={confirmMoveToTrash}
          isLoading={confirmationDialog.isLoading}
        />
      )}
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
                  <SelectItem key={type} value={type}>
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
                  {typeFilter}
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
                onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
              />
              {selectedIds.size}{" "}
              {selectedIds.size === 1
                ? "document selected"
                : "documents selected"}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {hasSelectedActive && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleMoveToTrash(
                      selectedDocuments
                        .filter((doc) => !doc.isTrashed)
                        .map((doc) => doc._id)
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
                        .filter((doc) => doc.isTrashed)
                        .map((doc) => doc._id)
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
                    selectedDocuments.map((doc) => doc._id)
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
            {isLoading ? (
              <div className="col-span-full flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : paginatedDocuments.length === 0 ? (
              <div className="col-span-full py-12 text-center text-sm text-muted-foreground">
                No documents found matching your criteria.
              </div>
            ) : (
              paginatedDocuments.map((doc) => {
                const config = documentTypeConfig[doc.type] ?? {
                  icon: FileText,
                  badgeClass: "bg-primary/10 text-primary",
                  accentClass: "bg-primary/10 text-primary",
                };
                const Icon = config.icon;

                return (
                  <Card
                    key={doc._id}
                    className="flex flex-col h-full border shadow-sm"
                  >
                    <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                      <div className="flex gap-3 min-w-0 flex-1">
                        <Checkbox
                          checked={selectedIds.has(doc._id)}
                          onCheckedChange={(checked) =>
                            handleSelect(doc._id, Boolean(checked))
                          }
                          className="mt-1 flex-shrink-0"
                        />
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-lg flex-shrink-0 ${config.accentClass}`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base font-semibold leading-tight text-foreground line-clamp-2 break-words">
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
                              {doc.isTrashed && (
                                <Badge
                                  variant="outline"
                                  className="border-destructive/40 text-destructive"
                                >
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
                            className="h-8 w-8 flex-shrink-0"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem
                            onClick={() => handlePreview(doc)}
                            disabled={isDownloading.has(doc._id)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            Preview
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDownload(doc)}
                            disabled={isDownloading.has(doc._id)}
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </DropdownMenuItem>
                          {!doc.isTrashed ? (
                            <DropdownMenuItem
                              onClick={() => handleMoveToTrash([doc._id])}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Move to Trash
                            </DropdownMenuItem>
                          ) : (
                            <>
                              <DropdownMenuItem
                                onClick={() => handleRestore([doc._id])}
                              >
                                <Undo2 className="mr-2 h-4 w-4" />
                                Restore
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleDeletePermanently([doc._id])
                                }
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
                    <CardContent className="space-y-3 text-sm flex-1 flex flex-col">
                      {doc.description && (
                        <p className="text-muted-foreground line-clamp-3 break-words">
                          {doc.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="truncate flex-1 mr-2">
                          Uploaded by {doc.uploadedBy}
                        </span>
                        <span className="flex-shrink-0">
                          {formatFileSize(doc.sizeInBytes)}
                        </span>
                      </div>
                      <div className="flex flex-col mt-auto text-xs text-muted-foreground pt-2">
                        <span className="mb-2">
                          {formatUploadedDate(
                            new Date(doc.uploadedAt).toISOString()
                          )}
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 flex-1"
                            onClick={() => handleDownload(doc)}
                            disabled={isDownloading.has(doc._id)}
                          >
                            {isDownloading.has(doc._id) ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Download className="mr-2 h-4 w-4" />
                            )}
                            Download
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 flex-1"
                            onClick={() => handlePreview(doc)}
                            disabled={isDownloading.has(doc._id)}
                          >
                            {isDownloading.has(doc._id) ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Eye className="mr-2 h-4 w-4" />
                            )}
                            Preview
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        ) : (
          <div className="rounded-md border">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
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
                  {paginatedDocuments.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-12 text-sm text-muted-foreground"
                      >
                        No documents found matching your criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedDocuments.map((doc) => {
                      const config = documentTypeConfig[doc.type] ?? {
                        icon: FileText,
                        badgeClass: "bg-primary/10 text-primary",
                        accentClass: "bg-primary/10 text-primary",
                      };
                      return (
                        <TableRow key={doc._id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedIds.has(doc._id)}
                              onCheckedChange={(checked) =>
                                handleSelect(doc._id, Boolean(checked))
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
                            <Badge className={config.badgeClass}>
                              {doc.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="uppercase">
                            {doc.format}
                          </TableCell>
                          <TableCell>
                            {formatFileSize(doc.sizeInBytes)}
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-muted-foreground">
                              {doc.uploadedBy}
                            </span>
                          </TableCell>
                          <TableCell>
                            {formatUploadedDate(
                              new Date(doc.uploadedAt).toISOString()
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handlePreview(doc)}
                                disabled={isDownloading.has(doc._id)}
                              >
                                {isDownloading.has(doc._id) ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleDownload(doc)}
                                disabled={isDownloading.has(doc._id)}
                              >
                                {isDownloading.has(doc._id) ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Download className="h-4 w-4" />
                                )}
                              </Button>
                              {!doc.isTrashed ? (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive"
                                  onClick={() => handleMoveToTrash([doc._id])}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              ) : (
                                <div className="flex gap-2">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleRestore([doc._id])}
                                  >
                                    <Undo2 className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive"
                                    onClick={() =>
                                      handleDeletePermanently([doc._id])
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
                    })
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        )}

        {!isLoading && paginatedDocuments.length > 0 ? (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={
              paginatedDocuments.length + (currentPage - 1) * pageSize
            }
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        ) : null}
      </div>
    </div>
  );
}
