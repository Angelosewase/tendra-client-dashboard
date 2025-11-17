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
import { AlertTriangle, AlertCircle, Info } from "lucide-react";

export interface IssueOrRisk {
  id: string;
  title: string;
  type: "issue" | "risk";
  severity: "low" | "medium" | "high" | "critical";
  owner: string;
  mitigation?: string;
  status: "open" | "mitigated" | "resolved" | "closed";
  score?: number;
}

interface IssuesRisksProps {
  items?: IssueOrRisk[];
}

const defaultItems: IssueOrRisk[] = [
  {
    id: "i1",
    title: "Delay in material procurement",
    type: "issue",
    severity: "high",
    owner: "Procurement Manager",
    mitigation: "Engaging alternative suppliers",
    status: "open",
    score: 7.5,
  },
  {
    id: "r1",
    title: "Potential weather disruption",
    type: "risk",
    severity: "medium",
    owner: "Project Manager",
    mitigation: "Contingency plan in place",
    status: "mitigated",
    score: 5.0,
  },
  {
    id: "i2",
    title: "Key personnel unavailability",
    type: "issue",
    severity: "critical",
    owner: "HR Manager",
    mitigation: "Backup team assigned",
    status: "resolved",
    score: 9.0,
  },
  {
    id: "r2",
    title: "Currency fluctuation risk",
    type: "risk",
    severity: "low",
    owner: "Finance Manager",
    status: "open",
    score: 3.0,
  },
];

const getSeverityBadge = (severity: IssueOrRisk["severity"]) => {
  const variants = {
    critical: "destructive",
    high: "default",
    medium: "secondary",
    low: "outline",
  } as const;

  const icons = {
    critical: AlertCircle,
    high: AlertTriangle,
    medium: AlertTriangle,
    low: Info,
  };

  const Icon = icons[severity];

  return (
    <Badge variant={variants[severity]} className="text-xs">
      <Icon className="h-3 w-3 mr-1" />
      {severity}
    </Badge>
  );
};

const getStatusBadge = (status: IssueOrRisk["status"]) => {
  switch (status) {
    case "resolved":
    case "closed":
      return <Badge variant="default" className="bg-green-500">Resolved</Badge>;
    case "mitigated":
      return <Badge variant="secondary">Mitigated</Badge>;
    default:
      return <Badge variant="outline">Open</Badge>;
  }
};

const getHeatmapColor = (score?: number) => {
  if (!score) return "bg-gray-200";
  if (score >= 8) return "bg-red-500";
  if (score >= 6) return "bg-orange-500";
  if (score >= 4) return "bg-yellow-500";
  return "bg-green-500";
};

export function IssuesRisks({ items = defaultItems }: IssuesRisksProps) {
  const columns: ColumnDef<IssueOrRisk>[] = [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Issue/Risk" />
      ),
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="flex items-center gap-2">
            <div
              className={`h-3 w-3 rounded-full ${getHeatmapColor(item.score)}`}
              title={`Severity Score: ${item.score || "N/A"}`}
            />
            <div className="flex-1">
              <span className="font-medium">{item.title}</span>
              <Badge variant="outline" className="ml-2 text-xs">
                {item.type}
              </Badge>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "severity",
      header: "Severity",
      cell: ({ row }) => getSeverityBadge(row.original.severity),
    },
    {
      accessorKey: "owner",
      header: "Owner",
      cell: ({ row }) => row.original.owner,
    },
    {
      accessorKey: "mitigation",
      header: "Mitigation",
      cell: ({ row }) => row.original.mitigation || "-",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.status),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Issues & Risks Register</CardTitle>
      </CardHeader>
      <CardContent>
        <TableProvider columns={columns} data={items}>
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

