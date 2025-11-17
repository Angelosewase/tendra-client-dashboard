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

export interface Milestone {
  id: string;
  title: string;
  dueDate: Date;
  actualDate?: Date;
  status: "pending" | "completed" | "overdue" | "at-risk";
  responsible: string;
  evidenceLink?: string;
}

interface MilestonesManagerProps {
  milestones?: Milestone[];
}

const defaultMilestones: Milestone[] = [
  {
    id: "m1",
    title: "Contract Signing",
    dueDate: new Date(2024, 0, 15),
    actualDate: new Date(2024, 0, 12),
    status: "completed",
    responsible: "Legal Team",
    evidenceLink: "/documents/contract-signed.pdf",
  },
  {
    id: "m2",
    title: "Initial Payment Received",
    dueDate: new Date(2024, 0, 30),
    actualDate: new Date(2024, 0, 28),
    status: "completed",
    responsible: "Finance Team",
    evidenceLink: "/documents/payment-receipt.pdf",
  },
  {
    id: "m3",
    title: "Resource Mobilization Complete",
    dueDate: new Date(2024, 1, 15),
    status: "at-risk",
    responsible: "Operations Manager",
  },
  {
    id: "m4",
    title: "First Deliverable Submission",
    dueDate: new Date(2024, 2, 1),
    status: "pending",
    responsible: "Project Manager",
  },
  {
    id: "m5",
    title: "Mid-term Review",
    dueDate: new Date(2024, 4, 1),
    status: "pending",
    responsible: "Project Manager",
  },
];

const getStatusBadge = (status: Milestone["status"]) => {
  switch (status) {
    case "completed":
      return (
        <Badge variant="default" className="bg-green-500">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Completed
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

const getHealthIndicator = (milestone: Milestone) => {
  const daysUntilDue = differenceInDays(milestone.dueDate, new Date());
  if (milestone.status === "completed") return "healthy";
  if (isPast(milestone.dueDate)) return "critical";
  if (daysUntilDue <= 7) return "warning";
  if (daysUntilDue <= 14) return "caution";
  return "healthy";
};

export function MilestonesManager({ milestones = defaultMilestones }: MilestonesManagerProps) {
  const columns: ColumnDef<Milestone>[] = [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Milestone" />
      ),
      cell: ({ row }) => {
        const milestone = row.original;
        const health = getHealthIndicator(milestone);
        return (
          <div className="flex items-center gap-2">
            <div
              className={`h-2 w-2 rounded-full ${
                health === "critical"
                  ? "bg-red-500"
                  : health === "warning"
                    ? "bg-orange-500"
                    : health === "caution"
                      ? "bg-yellow-500"
                      : "bg-green-500"
              }`}
            />
            <span className="font-medium">{milestone.title}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "dueDate",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Due Date" />
      ),
      cell: ({ row }) => format(row.original.dueDate, "MMM d, yyyy"),
    },
    {
      accessorKey: "actualDate",
      header: "Actual Date",
      cell: ({ row }) =>
        row.original.actualDate
          ? format(row.original.actualDate, "MMM d, yyyy")
          : "-",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.status),
    },
    {
      accessorKey: "responsible",
      header: "Responsible",
      cell: ({ row }) => row.original.responsible,
    },
    {
      id: "evidence",
      header: "Evidence",
      cell: ({ row }) =>
        row.original.evidenceLink ? (
          <Button variant="ghost" size="sm" asChild>
            <a href={row.original.evidenceLink} target="_blank" rel="noopener noreferrer">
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
        <CardTitle>Milestones Manager</CardTitle>
      </CardHeader>
      <CardContent>
        <TableProvider columns={columns} data={milestones}>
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

