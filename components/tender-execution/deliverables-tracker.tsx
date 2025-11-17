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
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock, XCircle, ExternalLink } from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";

export interface Deliverable {
  id: string;
  title: string;
  plannedDate: Date;
  deliveredDate?: Date;
  deliveryProofLink?: string;
  status: "pending" | "delivered" | "overdue" | "at-risk";
}

interface DeliverablesTrackerProps {
  deliverables?: Deliverable[];
}

const defaultDeliverables: Deliverable[] = [
  {
    id: "d1",
    title: "Project Inception Report",
    plannedDate: new Date(2024, 0, 30),
    deliveredDate: new Date(2024, 0, 28),
    status: "delivered",
    deliveryProofLink: "/documents/inception-report.pdf",
  },
  {
    id: "d2",
    title: "Quarterly Progress Report Q1",
    plannedDate: new Date(2024, 2, 31),
    status: "at-risk",
  },
  {
    id: "d3",
    title: "Technical Documentation",
    plannedDate: new Date(2024, 3, 15),
    status: "pending",
  },
  {
    id: "d4",
    title: "Training Materials",
    plannedDate: new Date(2024, 4, 1),
    status: "pending",
  },
  {
    id: "d5",
    title: "Final Project Report",
    plannedDate: new Date(2024, 6, 30),
    status: "pending",
  },
];

const getStatusBadge = (status: Deliverable["status"]) => {
  switch (status) {
    case "delivered":
      return (
        <Badge variant="default" className="bg-green-500">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Delivered
        </Badge>
      );
    case "overdue":
      return (
        <Badge variant="destructive">
          <XCircle className="h-3 w-3 mr-1" />
          Overdue
        </Badge>
      );
    case "at-risk":
      return (
        <Badge variant="destructive" className="bg-orange-500">
          <Clock className="h-3 w-3 mr-1" />
          At Risk
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
  }
};

const compareSchedule = (deliverable: Deliverable) => {
  if (deliverable.deliveredDate) {
    const daysDiff = differenceInDays(deliverable.deliveredDate, deliverable.plannedDate);
    if (daysDiff < 0) {
      return { text: `Delivered ${Math.abs(daysDiff)} days early`, variant: "success" as const };
    } else if (daysDiff > 0) {
      return { text: `Delivered ${daysDiff} days late`, variant: "warning" as const };
    }
    return { text: "Delivered on time", variant: "success" as const };
  }
  
  const daysUntilDue = differenceInDays(deliverable.plannedDate, new Date());
  if (isPast(deliverable.plannedDate)) {
    return { text: `Overdue by ${Math.abs(daysUntilDue)} days`, variant: "error" as const };
  }
  if (daysUntilDue <= 7) {
    return { text: `Due in ${daysUntilDue} days`, variant: "warning" as const };
  }
  return { text: `Due in ${daysUntilDue} days`, variant: "info" as const };
};

export function DeliverablesTracker({ deliverables = defaultDeliverables }: DeliverablesTrackerProps) {
  const columns: ColumnDef<Deliverable>[] = [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Deliverable" />
      ),
      cell: ({ row }) => <span className="font-medium">{row.original.title}</span>,
    },
    {
      accessorKey: "plannedDate",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Planned Date" />
      ),
      cell: ({ row }) => format(row.original.plannedDate, "MMM d, yyyy"),
    },
    {
      accessorKey: "deliveredDate",
      header: "Delivered Date",
      cell: ({ row }) =>
        row.original.deliveredDate
          ? format(row.original.deliveredDate, "MMM d, yyyy")
          : "-",
    },
    {
      id: "schedule",
      header: "Schedule Status",
      cell: ({ row }) => {
        const comparison = compareSchedule(row.original);
        return (
          <span
            className={`text-xs ${
              comparison.variant === "error"
                ? "text-destructive"
                : comparison.variant === "warning"
                  ? "text-orange-500"
                  : comparison.variant === "success"
                    ? "text-green-500"
                    : "text-muted-foreground"
            }`}
          >
            {comparison.text}
          </span>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.status),
    },
    {
      id: "proof",
      header: "Delivery Proof",
      cell: ({ row }) =>
        row.original.deliveryProofLink ? (
          <Button variant="ghost" size="sm" asChild>
            <a href={row.original.deliveryProofLink} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        ),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Deliverables Tracker</CardTitle>
      </CardHeader>
      <CardContent>
        <TableProvider columns={columns} data={deliverables}>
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

