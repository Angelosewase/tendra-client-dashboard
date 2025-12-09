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
  contacts?: ClientContact[];
}

const defaultContacts: ClientContact[] = [
  {
    id: "c1",
    name: "John Smith",
    role: "Project Director",
    email: "john.smith@client.com",
    phone: "+1-234-567-8900",
    lastInteraction: new Date(2024, 0, 15),
    pendingRequirements: ["Approval of Q1 report"],
    pendingDeadline: new Date(2024, 1, 1),
  },
  {
    id: "c2",
    name: "Sarah Johnson",
    role: "Contract Manager",
    email: "sarah.j@client.com",
    phone: "+1-234-567-8901",
    lastInteraction: new Date(2024, 0, 20),
  },
  {
    id: "c3",
    name: "Michael Brown",
    role: "Technical Lead",
    email: "m.brown@client.com",
    phone: "+1-234-567-8902",
    lastInteraction: new Date(2024, 0, 10),
    pendingRequirements: ["Technical specifications clarification"],
    pendingDeadline: new Date(2024, 0, 25),
  },
];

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

export function ClientCommunication({ contacts: initialContacts = defaultContacts }: ClientCommunicationProps) {
  const [contacts, setContacts] = useState<ClientContact[]>(initialContacts);
  const [searchQuery, setSearchQuery] = useState("");
  const [lastInteractionStart, setLastInteractionStart] = useState<Date | undefined>();
  const [lastInteractionEnd, setLastInteractionEnd] = useState<Date | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingContact, setEditingContact] = useState<ClientContact | null>(null);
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

  const confirmDelete = () => {
    if (deletingId) {
      setContacts(contacts.filter((c) => c.id !== deletingId));
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const handleSaveContact = () => {
    if (!formData.name || !formData.role || !formData.lastInteraction) {
      alert("Please fill in all required fields");
      return;
    }

    const contactData: ClientContact = {
      id: editingContact?.id || `c${Date.now()}`,
      name: formData.name,
      role: formData.role,
      email: formData.email || undefined,
      phone: formData.phone || undefined,
      lastInteraction: new Date(formData.lastInteraction),
      pendingRequirements: formData.pendingRequirements
        ? formData.pendingRequirements.split(",").map((r) => r.trim()).filter(Boolean)
        : undefined,
      pendingDeadline: formData.pendingDeadline ? new Date(formData.pendingDeadline) : undefined,
    };

    if (editingContact) {
      setContacts(contacts.map((c) => (c.id === editingContact.id ? contactData : c)));
    } else {
      setContacts([...contacts, contactData]);
    }

    setDialogOpen(false);
    setEditingContact(null);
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
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveContact}>
                  {editingContact ? "Update" : "Create"} Contact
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

