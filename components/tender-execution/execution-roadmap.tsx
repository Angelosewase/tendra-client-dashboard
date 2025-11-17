"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  GanttProvider,
  GanttHeader,
  GanttSidebar,
  GanttSidebarGroup,
  GanttSidebarItem,
  GanttTimeline,
  GanttFeatureList,
  GanttFeatureListGroup,
  GanttFeatureRow,
  GanttToday,
  type GanttFeature,
  type GanttStatus,
} from "@/components/kibo-ui/gantt";
import { BarChart3, TableIcon, Plus } from "lucide-react";

interface ExecutionPhase extends GanttFeature {
  description?: string;
}

interface ExecutionRoadmapProps {
  phases?: ExecutionPhase[];
}

const defaultPhases: ExecutionPhase[] = [
  {
    id: "phase-1",
    name: "Mobilization",
    startAt: new Date(2024, 0, 1),
    endAt: new Date(2024, 0, 30),
    status: { id: "completed", name: "Completed", color: "#22c55e" },
    description: "Initial setup and resource allocation",
  },
  {
    id: "phase-2",
    name: "Procurement",
    startAt: new Date(2024, 0, 25),
    endAt: new Date(2024, 2, 15),
    status: { id: "in-progress", name: "In Progress", color: "#3b82f6" },
    description: "Sourcing and acquiring resources",
  },
  {
    id: "phase-3",
    name: "Internal Review",
    startAt: new Date(2024, 2, 12),
    endAt: new Date(2024, 2, 25),
    status: { id: "pending", name: "Pending", color: "#e5e7eb" },
    description: "Internal quality checks and approvals",
  },
  {
    id: "phase-4",
    name: "Delivery",
    startAt: new Date(2024, 2, 24),
    endAt: new Date(2024, 5, 30),
    status: { id: "pending", name: "Pending", color: "#e5e7eb" },
    description: "Main delivery and implementation",
  },
  {
    id: "phase-5",
    name: "User Acceptance Testing",
    startAt: new Date(2024, 6, 1),
    endAt: new Date(2024, 6, 8),
    status: { id: "pending", name: "Pending", color: "#e5e7eb" },
    description: "Client/user acceptance and validation",
  },
  {
    id: "phase-6",
    name: "Reporting",
    startAt: new Date(2024, 6, 2),
    endAt: new Date(2024, 6, 15),
    status: { id: "pending", name: "Pending", color: "#e5e7eb" },
    description: "Progress reporting and documentation",
  },
  {
    id: "phase-7",
    name: "Audit",
    startAt: new Date(2024, 6, 10),
    endAt: new Date(2024, 6, 20),
    status: { id: "pending", name: "Pending", color: "#e5e7eb" },
    description: "External and internal audit of processes",
  },
  {
    id: "phase-8",
    name: "Close-out",
    startAt: new Date(2024, 6, 21),
    endAt: new Date(2024, 6, 30),
    status: { id: "pending", name: "Pending", color: "#e5e7eb" },
    description: "Final acceptance and closure",
  },
];

const statusOptions: GanttStatus[] = [
  { id: "pending", name: "Pending", color: "#e5e7eb" },
  { id: "in-progress", name: "In Progress", color: "#3b82f6" },
  { id: "completed", name: "Completed", color: "#22c55e" },
];

export function ExecutionRoadmap({ phases: initialPhases = defaultPhases }: ExecutionRoadmapProps) {
  const [viewMode, setViewMode] = useState<"roadmap" | "table">("roadmap");
  const [phases, setPhases] = useState<ExecutionPhase[]>(initialPhases);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newPhase, setNewPhase] = useState({
    name: "",
    description: "",
    startAt: "",
    endAt: "",
    statusId: "pending",
  });

  const groupedPhases = useMemo(() => {
    const groups: Record<string, GanttFeature[]> = {};
    phases.forEach((phase) => {
      const group = phase.status.name;
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(phase);
    });
    return groups;
  }, [phases]);

  const handleAddPhase = () => {
    if (!newPhase.name || !newPhase.startAt || !newPhase.endAt) {
      return;
    }

    const selectedStatus = statusOptions.find((s) => s.id === newPhase.statusId) || statusOptions[0];
    const phase: ExecutionPhase = {
      id: `phase-${Date.now()}`,
      name: newPhase.name,
      description: newPhase.description,
      startAt: new Date(newPhase.startAt),
      endAt: new Date(newPhase.endAt),
      status: selectedStatus,
    };

    setPhases([...phases, phase]);
    setNewPhase({
      name: "",
      description: "",
      startAt: "",
      endAt: "",
      statusId: "pending",
    });
    setIsAddDialogOpen(false);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadgeColor = (status: GanttStatus) => {
    return {
      backgroundColor: `${status.color}20`,
      color: status.color,
      borderColor: status.color,
    };
  };

  return (
    <div className="space-y-4">
      {/* Header with view toggle and add button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center ">
          <Button
            variant={viewMode === "roadmap" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("roadmap")}
            className="rounded-r-none"
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Roadmap
          </Button>
          <Button
            variant={viewMode === "table" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("table")}
            className="rounded-l-none"
          >
            <TableIcon className="h-4 w-4 mr-2" />
            Table
          </Button>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Phase
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Phase</DialogTitle>
              <DialogDescription>
                Add a new phase to the execution roadmap
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="phase-name">Phase Name *</Label>
                <Input
                  id="phase-name"
                  placeholder="Enter phase name"
                  value={newPhase.name}
                  onChange={(e) =>
                    setNewPhase({ ...newPhase, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phase-description">Description</Label>
                <Textarea
                  id="phase-description"
                  placeholder="Enter phase description (optional)"
                  value={newPhase.description}
                  onChange={(e) =>
                    setNewPhase({ ...newPhase, description: e.target.value })
                  }
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phase-start">Start Date *</Label>
                  <Input
                    id="phase-start"
                    type="date"
                    value={newPhase.startAt}
                    onChange={(e) =>
                      setNewPhase({ ...newPhase, startAt: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phase-end">End Date *</Label>
                  <Input
                    id="phase-end"
                    type="date"
                    value={newPhase.endAt}
                    onChange={(e) =>
                      setNewPhase({ ...newPhase, endAt: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phase-status">Status</Label>
                <Select
                  value={newPhase.statusId}
                  onValueChange={(value) =>
                    setNewPhase({ ...newPhase, statusId: value })
                  }
                >
                  <SelectTrigger id="phase-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status.id} value={status.id}>
                        {status.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleAddPhase}>Add Phase</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Content */}
      {viewMode === "roadmap" ? (
        <Card className="shadow-none p-0 -ml-8 -mr-8 border-none">
          <CardContent className="p-0">
            <div className="h-[95vh] w-full">
              <GanttProvider range="monthly" zoom={100}>
                <GanttSidebar>
                  {Object.entries(groupedPhases).map(([groupName, groupPhases]) => (
                    <GanttSidebarGroup key={groupName} name={groupName}>
                      {groupPhases.map((phase) => (
                        <GanttSidebarItem key={phase.id} feature={phase} />
                      ))}
                    </GanttSidebarGroup>
                  ))}
                </GanttSidebar>
                <GanttTimeline>
                  <GanttHeader />
                  <GanttFeatureList>
                    {Object.entries(groupedPhases).map(([groupName, groupPhases]) => (
                      <GanttFeatureListGroup key={groupName}>
                        <GanttFeatureRow features={groupPhases} />
                      </GanttFeatureListGroup>
                    ))}
                  </GanttFeatureList>
                  <GanttToday />
                </GanttTimeline>
              </GanttProvider>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Phase Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Duration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {phases.map((phase) => {
                    const duration = Math.ceil(
                      (phase.endAt.getTime() - phase.startAt.getTime()) /
                        (1000 * 60 * 60 * 24)
                    );
                    return (
                      <TableRow key={phase.id}>
                        <TableCell className="font-medium">
                          {phase.name}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {phase.description || "-"}
                        </TableCell>
                        <TableCell>
                          <span
                            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border"
                            style={getStatusBadgeColor(phase.status)}
                          >
                            {phase.status.name}
                          </span>
                        </TableCell>
                        <TableCell>{formatDate(phase.startAt)}</TableCell>
                        <TableCell>{formatDate(phase.endAt)}</TableCell>
                        <TableCell>{duration} days</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

