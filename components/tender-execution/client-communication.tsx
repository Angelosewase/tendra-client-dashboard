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
import { Mail, Phone, User, AlertCircle, Plus, MoreVertical, Edit, Trash2, X } from "lucide-react";
import { format, differenceInDays } from "date-fns";

export interface ClientContact {
  id: string;
  name: string;
  role: string;
  email?: string;
  phone?: string;
  lastInteraction: Date;
  pendingRequirements?: string[];
  pendingDeadline?: Date;
}

interface ClientCommunicationProps {
  tenderId?: Id<"tenders">;
  contacts?: ClientContact[]; // Optional prop for backward compatibility, but will be ignored if tenderId is provided
}

// Helper function to transform Convex contact to component format
const transformContact = (convexContact: {
  _id: Id<"clientContacts">;
  _creationTime: number;
  tenderId: Id<"tenders">;
  userId: string;
  name: string;
  role: string;
  email?: string;
  phone?: string;
  lastInteraction: number;
  pendingRequirements?: string[];
  pendingDeadline?: number;
}): ClientContact => {
  return {
    id: convexContact._id,
    name: convexContact.name,
    role: convexContact.role,
    email: convexContact.email,
    phone: convexContact.phone,
    lastInteraction: new Date(convexContact.lastInteraction),
    pendingRequirements: convexContact.pendingRequirements,
    pendingDeadline: convexContact.pendingDeadline
      ? new Date(convexContact.pendingDeadline)
      : undefined,
  };
};

const defaultContacts: ClientContact[] = [];

const checkPendingDeadline = (contact: ClientContact) => {
  if (!contact.pendingDeadline) return null;
  const daysUntilDeadline = differenceInDays(contact.pendingDeadline, new Date());
  if (daysUntilDeadline <= 3 && daysUntilDeadline >= 0) {
    return (
      <div className="flex items-center gap-1 text-xs text-destructive mt-1">
        <AlertCircle className="h-3 w-3" />
        <span>Deadline in {daysUntilDeadline} days</span>
      </div>
    );
  }
  return null;
};

export function ClientCommunication({
  tenderId,
  contacts: initialContacts = defaultContacts,
}: ClientCommunicationProps) {
  const { user } = useAuthContext();

  // Fetch contacts from Convex if tenderId is provided
  const convexContacts = useQuery(
    api.execution.getClientContactsByTender,
    tenderId ? { tenderId } : "skip"
  );

  // Transform Convex contacts to component format
  const contactsFromConvex = useMemo(() => {
    if (!convexContacts) return [];
    return convexContacts.map(transformContact);
  }, [convexContacts]);

  // Use Convex data if available, otherwise fall back to initialContacts (for backward compatibility)
  const contacts = tenderId ? contactsFromConvex : initialContacts;

  // Mutations
  const createContactMutation = useMutation(api.execution.createClientContact);
  const updateContactMutation = useMutation(api.execution.updateClientContact);
  const deleteContactMutation = useMutation(api.execution.deleteClientContact);

  const [searchQuery, setSearchQuery] = useState("");
  const [lastInteractionStart, setLastInteractionStart] = useState<Date | undefined>();
  const [lastInteractionEnd, setLastInteractionEnd] = useState<Date | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingContact, setEditingContact] = useState<ClientContact | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    email: "",
    phone: "",
    lastInteraction: "",
    pendingRequirements: "",
    pendingDeadline: "",
  });

  // Filter contacts
  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (contact.email && contact.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (contact.phone && contact.phone.toLowerCase().includes(searchQuery.toLowerCase()));

      // Date range filter
      const contactDate = contact.lastInteraction;
      const matchesDateRange =
        (!lastInteractionStart || contactDate >= lastInteractionStart) &&
        (!lastInteractionEnd || contactDate <= lastInteractionEnd);

      return matchesSearch && matchesDateRange;
    });
  }, [contacts, searchQuery, lastInteractionStart, lastInteractionEnd]);

  // Paginate contacts
  const totalPages = Math.ceil(filteredContacts.length / pageSize);
  const paginatedContacts = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredContacts.slice(startIndex, endIndex);
  }, [filteredContacts, currentPage, pageSize]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, lastInteractionStart, lastInteractionEnd]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleAddContact = () => {
    setEditingContact(null);
    setFormData({
      name: "",
      role: "",
      email: "",
      phone: "",
      lastInteraction: "",
      pendingRequirements: "",
      pendingDeadline: "",
    });
    setDialogOpen(true);
  };

  const handleEditContact = (contact: ClientContact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      role: contact.role,
      email: contact.email || "",
      phone: contact.phone || "",
      lastInteraction: format(contact.lastInteraction, "yyyy-MM-dd"),
      pendingRequirements: contact.pendingRequirements?.join(", ") || "",
      pendingDeadline: contact.pendingDeadline ? format(contact.pendingDeadline, "yyyy-MM-dd") : "",
    });
    setDialogOpen(true);
  };

  const handleDeleteContact = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingId || !user?.id) return;

    try {
      setIsLoading(true);
      await deleteContactMutation({
        contactId: deletingId as Id<"clientContacts">,
        userId: user.id,
      });
      toast.success("Contact deleted successfully");
      setDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting contact:", error);
      toast.error("Failed to delete contact");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveContact = async () => {
    if (!formData.name || !formData.role || !formData.lastInteraction) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!tenderId || !user?.id) {
      toast.error("Tender ID or user ID is missing");
      return;
    }

    try {
      setIsLoading(true);
      const lastInteractionTimestamp = new Date(formData.lastInteraction).getTime();
      const pendingDeadlineTimestamp = formData.pendingDeadline
        ? new Date(formData.pendingDeadline).getTime()
        : undefined;
      const pendingRequirements = formData.pendingRequirements
        ? formData.pendingRequirements.split(",").map((r) => r.trim()).filter(Boolean)
        : undefined;

      if (editingContact) {
        await updateContactMutation({
          contactId: editingContact.id as Id<"clientContacts">,
          userId: user.id,
          name: formData.name,
          role: formData.role,
          email: formData.email || null,
          phone: formData.phone || null,
          lastInteraction: lastInteractionTimestamp,
          pendingRequirements: pendingRequirements || null,
          pendingDeadline: pendingDeadlineTimestamp || null,
        });
        toast.success("Contact updated successfully");
      } else {
        await createContactMutation({
          tenderId,
          userId: user.id,
          name: formData.name,
          role: formData.role,
          email: formData.email || undefined,
          phone: formData.phone || undefined,
          lastInteraction: lastInteractionTimestamp,
          pendingRequirements,
          pendingDeadline: pendingDeadlineTimestamp,
        });
        toast.success("Contact created successfully");
      }

      setDialogOpen(false);
      setEditingContact(null);
      setFormData({
        name: "",
        role: "",
        email: "",
        phone: "",
        lastInteraction: "",
        pendingRequirements: "",
        pendingDeadline: "",
      });
    } catch (error) {
      console.error("Error saving contact:", error);
      toast.error(`Failed to ${editingContact ? "update" : "create"} contact`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setLastInteractionStart(undefined);
    setLastInteractionEnd(undefined);
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    lastInteractionStart !== undefined ||
    lastInteractionEnd !== undefined;

  const columns: ColumnDef<ClientContact>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Contact Person" />
      ),
      cell: ({ row }) => {
        const contact = row.original;
        const deadlineAlert = checkPendingDeadline(contact);
        return (
          <div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <span className="font-medium">{contact.name}</span>
                <span className="text-sm text-muted-foreground ml-2">({contact.role})</span>
              </div>
            </div>
            {deadlineAlert}
          </div>
        );
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) =>
        row.original.email ? (
          <div className="flex items-center gap-1">
            <Mail className="h-3 w-3 text-muted-foreground" />
            <span className="text-sm">{row.original.email}</span>
          </div>
        ) : (
          "-"
        ),
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) =>
        row.original.phone ? (
          <div className="flex items-center gap-1">
            <Phone className="h-3 w-3 text-muted-foreground" />
            <span className="text-sm">{row.original.phone}</span>
          </div>
        ) : (
          "-"
        ),
    },
    {
      accessorKey: "lastInteraction",
      header: "Last Interaction",
      cell: ({ row }) => format(row.original.lastInteraction, "MMM d, yyyy"),
    },
    {
      id: "pending",
      header: "Pending Requirements",
      cell: ({ row }) =>
        row.original.pendingRequirements && row.original.pendingRequirements.length > 0 ? (
          <div className="space-y-1">
            {row.original.pendingRequirements.map((req, idx) => (
              <Badge key={idx} variant="outline" className="text-xs mr-1">
                {req}
              </Badge>
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const contact = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEditContact(contact)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDeleteContact(contact.id)}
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
                setEditingContact(null);
                setFormData({
                  name: "",
                  role: "",
                  email: "",
                  phone: "",
                  lastInteraction: "",
                  pendingRequirements: "",
                  pendingDeadline: "",
                });
              }
            }}
          >
            <Button
              onClick={handleAddContact}
              size="sm"
              className="ml-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Contact
            </Button>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingContact ? "Edit Contact" : "Add New Contact"}
                </DialogTitle>
                <DialogDescription>
                  {editingContact
                    ? "Update the contact details below."
                    : "Fill in the details to create a new client contact."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      placeholder="Enter contact name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">
                      Role <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="role"
                      placeholder="Enter role"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="email@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1-234-567-8900"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastInteraction">
                    Last Interaction <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="lastInteraction"
                    type="date"
                    value={formData.lastInteraction}
                    onChange={(e) => setFormData({ ...formData, lastInteraction: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pendingRequirements">Pending Requirements (comma-separated)</Label>
                  <Input
                    id="pendingRequirements"
                    placeholder="Requirement 1, Requirement 2"
                    value={formData.pendingRequirements}
                    onChange={(e) => setFormData({ ...formData, pendingRequirements: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pendingDeadline">Pending Deadline</Label>
                  <Input
                    id="pendingDeadline"
                    type="date"
                    value={formData.pendingDeadline}
                    onChange={(e) => setFormData({ ...formData, pendingDeadline: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isLoading}>
                  Cancel
                </Button>
                <Button onClick={handleSaveContact} disabled={isLoading}>
                  {isLoading ? "Saving..." : editingContact ? "Update" : "Create"} Contact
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
                placeholder="Search by name, role, email, or phone..."
              />
              </div>

              <DateRangeFilter
                label="Last Interaction"
                startDate={lastInteractionStart}
                endDate={lastInteractionEnd}
                onStartDateChange={setLastInteractionStart}
                onEndDateChange={setLastInteractionEnd}
                onClear={() => {
                  setLastInteractionStart(undefined);
                  setLastInteractionEnd(undefined);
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
                {(lastInteractionStart || lastInteractionEnd) && (
                  <Badge variant="secondary" className="gap-1">
                    Date range
                    <button
                      onClick={() => {
                        setLastInteractionStart(undefined);
                        setLastInteractionEnd(undefined);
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

          {paginatedContacts.length > 0 ? (
            <>
              <TableProvider columns={columns} data={paginatedContacts}>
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

              {filteredContacts.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={filteredContacts.length}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
            </>
          ) : (
            <div className="py-12 text-center text-sm text-muted-foreground">
              {hasActiveFilters
                ? "No contacts found matching your criteria."
                : "No contacts available. Add your first contact to get started."}
            </div>
          )}
        </div>
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the contact.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletingId(null)} disabled={isLoading}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isLoading}
            >
              {isLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

