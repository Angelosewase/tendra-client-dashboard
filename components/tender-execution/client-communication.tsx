"use client";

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
import { Mail, Phone, User, AlertCircle } from "lucide-react";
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

export function ClientCommunication({ contacts = defaultContacts }: ClientCommunicationProps) {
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
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Client Communication Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <TableProvider columns={columns} data={contacts}>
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
      </CardContent>
    </Card>
  );
}

