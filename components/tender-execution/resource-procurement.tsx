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
import { AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";

export interface Resource {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  vendor?: string;
  cost?: number;
  currency?: string;
  expectedArrival: Date;
  status: "pending" | "ordered" | "in-transit" | "received" | "delayed";
  milestoneThreat?: string;
}

interface ResourceProcurementProps {
  resources?: Resource[];
}

const defaultResources: Resource[] = [
  {
    id: "r1",
    name: "Construction Materials - Cement",
    quantity: 500,
    unit: "bags",
    vendor: "ABC Supplies Ltd",
    cost: 25000,
    currency: "USD",
    expectedArrival: new Date(2024, 1, 15),
    status: "ordered",
    milestoneThreat: "m3",
  },
  {
    id: "r2",
    name: "Equipment - Excavator",
    quantity: 2,
    unit: "units",
    vendor: "Heavy Machinery Co",
    cost: 15000,
    currency: "USD",
    expectedArrival: new Date(2024, 1, 20),
    status: "in-transit",
  },
  {
    id: "r3",
    name: "IT Equipment - Laptops",
    quantity: 20,
    unit: "units",
    vendor: "Tech Solutions Inc",
    cost: 30000,
    currency: "USD",
    expectedArrival: new Date(2024, 0, 25),
    status: "received",
  },
  {
    id: "r4",
    name: "Office Furniture",
    quantity: 50,
    unit: "pieces",
    vendor: "Furniture World",
    cost: 12000,
    currency: "USD",
    expectedArrival: new Date(2024, 0, 30),
    status: "delayed",
    milestoneThreat: "m2",
  },
];

const getStatusBadge = (status: Resource["status"]) => {
  switch (status) {
    case "received":
      return (
        <Badge variant="default" className="bg-green-500">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Received
        </Badge>
      );
    case "in-transit":
      return (
        <Badge variant="default" className="bg-blue-500">
          <Clock className="h-3 w-3 mr-1" />
          In Transit
        </Badge>
      );
    case "ordered":
      return (
        <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          Ordered
        </Badge>
      );
    case "delayed":
      return (
        <Badge variant="destructive">
          <XCircle className="h-3 w-3 mr-1" />
          Delayed
        </Badge>
      );
    default:
      return (
        <Badge variant="outline">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
  }
};

const checkThreat = (resource: Resource) => {
  if (!resource.milestoneThreat) return null;
  const daysUntilArrival = differenceInDays(resource.expectedArrival, new Date());
  const isOverdue = isPast(resource.expectedArrival);
  
  if (isOverdue || daysUntilArrival <= 7) {
    return (
      <div className="flex items-center gap-1 text-xs text-destructive">
        <AlertTriangle className="h-3 w-3" />
        <span>Threatens milestone</span>
      </div>
    );
  }
  return null;
};

export function ResourceProcurement({ resources = defaultResources }: ResourceProcurementProps) {
  const columns: ColumnDef<Resource>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Resource/Item" />
      ),
      cell: ({ row }) => {
        const resource = row.original;
        const threat = checkThreat(resource);
        return (
          <div className="space-y-1">
            <span className="font-medium">{resource.name}</span>
            {threat}
          </div>
        );
      },
    },
    {
      accessorKey: "quantity",
      header: "Quantity",
      cell: ({ row }) => `${row.original.quantity} ${row.original.unit}`,
    },
    {
      accessorKey: "vendor",
      header: "Vendor",
      cell: ({ row }) => row.original.vendor || "-",
    },
    {
      accessorKey: "cost",
      header: "Cost",
      cell: ({ row }) =>
        row.original.cost
          ? `${row.original.currency || "USD"} ${row.original.cost.toLocaleString()}`
          : "-",
    },
    {
      accessorKey: "expectedArrival",
      header: "Expected Arrival",
      cell: ({ row }) => format(row.original.expectedArrival, "MMM d, yyyy"),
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
        <CardTitle>Resource & Procurement Tracking</CardTitle>
      </CardHeader>
      <CardContent>
        <TableProvider columns={columns} data={resources}>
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

