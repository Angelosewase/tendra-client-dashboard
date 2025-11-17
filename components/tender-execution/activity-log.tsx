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
import { format, startOfWeek, endOfWeek, isWithinInterval } from "date-fns";

export interface ActivityLogEntry {
  id: string;
  timestamp: Date;
  user: string;
  action: string;
  notes?: string;
  category?: "milestone" | "task" | "deliverable" | "communication" | "risk" | "other";
}

interface ActivityLogProps {
  activities?: ActivityLogEntry[];
}

const defaultActivities: ActivityLogEntry[] = [
  {
    id: "a1",
    timestamp: new Date(2024, 0, 15, 10, 30),
    user: "John Doe",
    action: "Completed milestone: Contract Signing",
    category: "milestone",
  },
  {
    id: "a2",
    timestamp: new Date(2024, 0, 16, 14, 20),
    user: "Jane Smith",
    action: "Updated task: Hire project team members",
    category: "task",
    notes: "Interviewed 3 candidates",
  },
  {
    id: "a3",
    timestamp: new Date(2024, 0, 17, 9, 15),
    user: "Bob Johnson",
    action: "Submitted deliverable: Project Inception Report",
    category: "deliverable",
  },
  {
    id: "a4",
    timestamp: new Date(2024, 0, 18, 11, 45),
    user: "Alice Brown",
    action: "Logged new risk: Potential weather disruption",
    category: "risk",
  },
  {
    id: "a5",
    timestamp: new Date(2024, 0, 19, 16, 0),
    user: "John Doe",
    action: "Client meeting: Quarterly review",
    category: "communication",
    notes: "Discussed Q1 progress and upcoming milestones",
  },
];

const getCategoryBadge = (category?: ActivityLogEntry["category"]) => {
  if (!category) return null;
  return (
    <Badge variant="outline" className="text-xs">
      {category}
    </Badge>
  );
};

const getWeeklyDigest = (activities: ActivityLogEntry[]) => {
  const now = new Date();
  const weekStart = startOfWeek(now);
  const weekEnd = endOfWeek(now);
  
  const thisWeekActivities = activities.filter((activity) =>
    isWithinInterval(activity.timestamp, { start: weekStart, end: weekEnd })
  );

  return {
    count: thisWeekActivities.length,
    summary: `This week: ${thisWeekActivities.length} activities logged`,
  };
};

export function ActivityLog({ activities = defaultActivities }: ActivityLogProps) {
  const weeklyDigest = getWeeklyDigest(activities);

  const columns: ColumnDef<ActivityLogEntry>[] = [
    {
      accessorKey: "timestamp",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Timestamp" />
      ),
      cell: ({ row }) => format(row.original.timestamp, "MMM d, yyyy HH:mm"),
    },
    {
      accessorKey: "user",
      header: "User",
      cell: ({ row }) => row.original.user,
    },
    {
      accessorKey: "action",
      header: "Action",
      cell: ({ row }) => {
        const entry = row.original;
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span>{entry.action}</span>
              {getCategoryBadge(entry.category)}
            </div>
            {entry.notes && (
              <p className="text-xs text-muted-foreground">{entry.notes}</p>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Internal Activity Log</CardTitle>
          <Badge variant="secondary">{weeklyDigest.summary}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <TableProvider columns={columns} data={activities}>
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

