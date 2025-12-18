"use client";

import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  BarChart3,
  TableIcon,
  Plus,
  Rocket,
  ShoppingCart,
  FileCheck,
  Truck,
  CheckCircle2,
  FileText,
  Shield,
  CheckSquare,
  Edit,
  Trash2,
  ChevronDown,
  Loader2,
  Clock,
  Play,
  Calendar,
  CalendarDays,
  CalendarRange,
  type LucideIcon,
} from "lucide-react";

interface ExecutionPhase extends GanttFeature {
  description?: string;
  icon?: LucideIcon;
  phaseColor?: string;
  _id?: Id<"executionPhases">;
}

type PhaseStatus = "pending" | "in-progress" | "completed";

interface ExecutionRoadmapProps {
  tenderId?: Id<"tenders">;
  phases?: ExecutionPhase[];
}

// Phase type configuration with icons and colors
const phaseConfig: Record<string, { icon: LucideIcon; color: string }> = {
  mobilization: { icon: Rocket, color: "#8b5cf6" },
  procurement: { icon: ShoppingCart, color: "#3b82f6" },
  "internal review": { icon: FileCheck, color: "#f59e0b" },
  delivery: { icon: Truck, color: "#10b981" },
  "user acceptance testing": { icon: CheckCircle2, color: "#06b6d4" },
  reporting: { icon: FileText, color: "#6366f1" },
  audit: { icon: Shield, color: "#ef4444" },
  "close-out": { icon: CheckSquare, color: "#14b8a6" },
};

const getPhaseConfig = (phaseName: string) => {
  const key = phaseName.toLowerCase();
  return (
    phaseConfig[key] ||
    Object.entries(phaseConfig).find(([k]) => key.includes(k))?.[1] || {
      icon: CheckSquare,
      color: "#6b7280",
    }
  );
};

const defaultPhases: ExecutionPhase[] = [
  {
    id: "phase-1",
    name: "Mobilization",
    startAt: new Date(2024, 0, 1),
    endAt: new Date(2024, 0, 30),
    status: { id: "completed", name: "Completed", color: "#22c55e" },
    description: "Initial setup and resource allocation",
    ...getPhaseConfig("Mobilization"),
  },
  {
    id: "phase-2",
    name: "Procurement",
    startAt: new Date(2024, 0, 25),
    endAt: new Date(2024, 2, 15),
    status: { id: "in-progress", name: "In Progress", color: "#3b82f6" },
    description: "Sourcing and acquiring resources",
    ...getPhaseConfig("Procurement"),
  },
  {
    id: "phase-3",
    name: "Internal Review",
    startAt: new Date(2024, 2, 12),
    endAt: new Date(2024, 2, 25),
    status: { id: "pending", name: "Pending", color: "#f59e0b" },
    description: "Internal quality checks and approvals",
    ...getPhaseConfig("Internal Review"),
  },
  {
    id: "phase-4",
    name: "Delivery",
    startAt: new Date(2024, 2, 24),
    endAt: new Date(2024, 5, 30),
    status: { id: "pending", name: "Pending", color: "#10b981" },
    description: "Main delivery and implementation",
    ...getPhaseConfig("Delivery"),
  },
  {
    id: "phase-5",
    name: "User Acceptance Testing",
    startAt: new Date(2024, 6, 1),
    endAt: new Date(2024, 6, 8),
    status: { id: "pending", name: "Pending", color: "#06b6d4" },
    description: "Client/user acceptance and validation",
    ...getPhaseConfig("User Acceptance Testing"),
  },
  {
    id: "phase-6",
    name: "Reporting",
    startAt: new Date(2024, 6, 2),
    endAt: new Date(2024, 6, 15),
    status: { id: "pending", name: "Pending", color: "#6366f1" },
    description: "Progress reporting and documentation",
    ...getPhaseConfig("Reporting"),
  },
  {
    id: "phase-7",
    name: "Audit",
    startAt: new Date(2024, 6, 10),
    endAt: new Date(2024, 6, 20),
    status: { id: "pending", name: "Pending", color: "#ef4444" },
    description: "External and internal audit of processes",
    ...getPhaseConfig("Audit"),
  },
  {
    id: "phase-8",
    name: "Close-out",
    startAt: new Date(2024, 6, 21),
    endAt: new Date(2024, 6, 30),
    status: { id: "pending", name: "Pending", color: "#14b8a6" },
    description: "Final acceptance and closure",
    ...getPhaseConfig("Close-out"),
  },
];

const statusOptions: GanttStatus[] = [
  { id: "pending", name: "Pending", color: "#f59e0b" },
  { id: "in-progress", name: "In Progress", color: "#3b82f6" },
  { id: "completed", name: "Completed", color: "#22c55e" },
];

export function ExecutionRoadmap({
  tenderId,
  phases: initialPhases = defaultPhases,
}: ExecutionRoadmapProps) {
  const { user } = useAuthContext();
  const [viewMode, setViewMode] = useState<"roadmap" | "table">("roadmap");
  const [timelineRange, setTimelineRange] = useState<"daily" | "monthly" | "quarterly">("monthly");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedPhase, setSelectedPhase] = useState<ExecutionPhase | null>(
    null
  );
  const [isEditMode, setIsEditMode] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [newPhase, setNewPhase] = useState({
    name: "",
    description: "",
    startAt: "",
    endAt: "",
    statusId: "pending" as PhaseStatus,
  });
  const [editPhase, setEditPhase] = useState({
    name: "",
    description: "",
    startAt: "",
    endAt: "",
    statusId: "pending" as PhaseStatus,
  });

  // Convex queries and mutations
  const phasesData = useQuery(
    api.execution.getPhasesByTender,
    tenderId ? { tenderId } : "skip"
  );
  const createPhaseMutation = useMutation(api.execution.createPhase);
  const updatePhaseMutation = useMutation(api.execution.updatePhase);
  const updatePhaseStatusMutation = useMutation(api.execution.updatePhaseStatus);
  const deletePhaseMutation = useMutation(api.execution.deletePhase);

  // Transform Convex data to component format
  const phases: ExecutionPhase[] = useMemo(() => {
    if (!phasesData || phasesData.length === 0) {
      return initialPhases;
    }

    return phasesData.map((phase) => {
      const config = getPhaseConfig(phase.name);
      const statusOption = statusOptions.find((s) => s.id === phase.status) || statusOptions[0];
      return {
        id: phase._id,
        _id: phase._id,
        name: phase.name,
        description: phase.description,
        startAt: new Date(phase.startAt),
        endAt: new Date(phase.endAt),
        status: statusOption,
        phaseType: phase.phaseType,
        ...config,
      };
    });
  }, [phasesData, initialPhases]);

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

  const handleAddPhase = async () => {
    if (!newPhase.name || !newPhase.startAt || !newPhase.endAt) {
      return;
    }

    if (!tenderId || !user?.id) {
      toast.error("Unable to add phase. Please try again.");
      return;
    }

    setIsLoading(true);
    try {
      await createPhaseMutation({
        tenderId,
        userId: user.id,
        name: newPhase.name,
        description: newPhase.description || undefined,
        startAt: new Date(newPhase.startAt).getTime(),
        endAt: new Date(newPhase.endAt).getTime(),
        status: newPhase.statusId as PhaseStatus,
        phaseType: newPhase.name.toLowerCase(),
      });

      setNewPhase({
        name: "",
        description: "",
        startAt: "",
        endAt: "",
        statusId: "pending",
      });
      setIsAddDialogOpen(false);
      toast.success("Phase added successfully");
    } catch (error) {
      console.error("Failed to add phase:", error);
      toast.error("Failed to add phase");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePhase = async () => {
    if (!selectedPhase || !editPhase.name || !editPhase.startAt || !editPhase.endAt) {
      return;
    }

    if (!selectedPhase._id || !user?.id) {
      toast.error("Unable to update phase. Please try again.");
      return;
    }

    setIsLoading(true);
    try {
      await updatePhaseMutation({
        phaseId: selectedPhase._id,
        userId: user.id,
        name: editPhase.name,
        description: editPhase.description || undefined,
        startAt: new Date(editPhase.startAt).getTime(),
        endAt: new Date(editPhase.endAt).getTime(),
        status: editPhase.statusId as PhaseStatus,
        phaseType: editPhase.name.toLowerCase(),
      });
      
      setIsEditMode(false);
      setSelectedPhase(null);
      toast.success("Phase updated successfully");
    } catch (error) {
      console.error("Failed to update phase:", error);
      toast.error("Failed to update phase");
    } finally {
      setIsLoading(false);
    }
  };

  // Quick status change handler
  const handleQuickStatusChange = async (phase: ExecutionPhase, newStatus: PhaseStatus) => {
    if (!phase._id || !user?.id) {
      toast.error("Unable to update status. Please try again.");
      return;
    }

    try {
      await updatePhaseStatusMutation({
        phaseId: phase._id,
        userId: user.id,
        status: newStatus,
      });
      
      // Update the selected phase in the dialog to reflect the change immediately
      const newStatusOption = statusOptions.find(s => s.id === newStatus);
      if (selectedPhase && selectedPhase._id === phase._id && newStatusOption) {
        setSelectedPhase({
          ...selectedPhase,
          status: newStatusOption,
        });
      }
      
      toast.success(`Phase marked as ${newStatusOption?.name}`);
    } catch (error) {
      console.error("Failed to update status:", error);
      toast.error("Failed to update status");
    }
  };

  const handleDeletePhase = async () => {
    if (!selectedPhase || !selectedPhase._id || !user?.id) {
      toast.error("Unable to delete phase. Please try again.");
      return;
    }

    setIsLoading(true);
    try {
      await deletePhaseMutation({
        phaseId: selectedPhase._id,
        userId: user.id,
      });
      setIsDeleteDialogOpen(false);
      setSelectedPhase(null);
      toast.success("Phase deleted successfully");
    } catch (error) {
      console.error("Failed to delete phase:", error);
      toast.error("Failed to delete phase");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = () => {
    if (!selectedPhase) return;
    
    setEditPhase({
      name: selectedPhase.name,
      description: selectedPhase.description || "",
      startAt: selectedPhase.startAt.toISOString().split("T")[0],
      endAt: selectedPhase.endAt.toISOString().split("T")[0],
      statusId: selectedPhase.status.id as PhaseStatus,
    });
    setIsEditMode(true);
  };

  const handleDeleteClick = () => {
    setIsDeleteDialogOpen(true);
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

  const calculateProgress = (phase: ExecutionPhase) => {
    const now = new Date();
    const start = phase.startAt.getTime();
    const end = phase.endAt.getTime();
    const current = now.getTime();

    if (current < start) return 0;
    if (current > end) return 100;
    return Math.round(((current - start) / (end - start)) * 100);
  };

  const getDaysRemaining = (phase: ExecutionPhase) => {
    const now = new Date();
    const end = phase.endAt.getTime();
    const current = now.getTime();
    const diff = end - current;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div className="space-y-4">
      {/* Header with view toggle and add button */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4">
          {/* View Mode Toggle */}
          <div className="flex items-center">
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

          {/* Timeline Range Toggle - Only show when in roadmap view */}
          {viewMode === "roadmap" && (
            <div className="flex items-center">
              <Button
                variant={timelineRange === "daily" ? "default" : "outline"}
                size="sm"
                onClick={() => setTimelineRange("daily")}
                className="rounded-r-none"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Daily
              </Button>
              <Button
                variant={timelineRange === "monthly" ? "default" : "outline"}
                size="sm"
                onClick={() => setTimelineRange("monthly")}
                className="rounded-none border-x-0"
              >
                <CalendarDays className="h-4 w-4 mr-2" />
                Monthly
              </Button>
              <Button
                variant={timelineRange === "quarterly" ? "default" : "outline"}
                size="sm"
                onClick={() => setTimelineRange("quarterly")}
                className="rounded-l-none"
              >
                <CalendarRange className="h-4 w-4 mr-2" />
                Quarterly
              </Button>
            </div>
          )}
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
                  onValueChange={(value: PhaseStatus) =>
                    setNewPhase({ ...newPhase, statusId: value })
                  }
                >
                  <SelectTrigger id="phase-status" className="w-full">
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
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button onClick={handleAddPhase} disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Phase"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Phase Details Dialog */}
      {selectedPhase && (
        <Dialog
          open={!!selectedPhase && !isDeleteDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedPhase(null);
              setIsEditMode(false);
            }
          }}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg shadow-sm"
                    style={{
                      backgroundColor: `${
                        selectedPhase.phaseColor || selectedPhase.status.color
                      }20`,
                      color:
                        selectedPhase.phaseColor || selectedPhase.status.color,
                    }}
                  >
                    {selectedPhase.icon && (
                      <selectedPhase.icon className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <DialogTitle className="text-xl">
                      {isEditMode ? "Edit Phase" : selectedPhase.name}
                    </DialogTitle>
                    <DialogDescription className="mt-1">
                      {isEditMode
                        ? "Update phase details and timeline"
                        : "Phase execution details and timeline"}
                    </DialogDescription>
                  </div>
                </div>
                {!isEditMode && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleEditClick}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleDeleteClick}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                )}
              </div>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {isEditMode ? (
                /* Edit Form */
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-phase-name">Phase Name *</Label>
                    <Input
                      id="edit-phase-name"
                      placeholder="Enter phase name"
                      value={editPhase.name}
                      onChange={(e) =>
                        setEditPhase({ ...editPhase, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-phase-description">Description</Label>
                    <Textarea
                      id="edit-phase-description"
                      placeholder="Enter phase description (optional)"
                      value={editPhase.description}
                      onChange={(e) =>
                        setEditPhase({
                          ...editPhase,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-phase-start">Start Date *</Label>
                      <Input
                        id="edit-phase-start"
                        type="date"
                        value={editPhase.startAt}
                        onChange={(e) =>
                          setEditPhase({
                            ...editPhase,
                            startAt: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-phase-end">End Date *</Label>
                      <Input
                        id="edit-phase-end"
                        type="date"
                        value={editPhase.endAt}
                        onChange={(e) =>
                          setEditPhase({
                            ...editPhase,
                            endAt: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-phase-status">Status</Label>
                    <Select
                      value={editPhase.statusId}
                      onValueChange={(value: PhaseStatus) =>
                        setEditPhase({ ...editPhase, statusId: value })
                      }
                    >
                      <SelectTrigger id="edit-phase-status" className="w-full">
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
              ) : (
                <>
                  {/* Description */}
                  {selectedPhase.description && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        Description
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedPhase.description}
                      </p>
                    </div>
                  )}

              {/* Quick Status Change */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Quick Status Change
                </h3>
                <div className="flex items-center gap-2">
                  {statusOptions.map((status) => (
                    <Button
                      key={status.id}
                      variant={selectedPhase.status.id === status.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleQuickStatusChange(selectedPhase, status.id as PhaseStatus)}
                      className="flex items-center gap-1.5"
                      style={selectedPhase.status.id === status.id ? {
                        backgroundColor: status.color,
                        borderColor: status.color,
                      } : undefined}
                    >
                      {status.id === "pending" && <Clock className="h-3.5 w-3.5" />}
                      {status.id === "in-progress" && <Play className="h-3.5 w-3.5" />}
                      {status.id === "completed" && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {status.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Status and Progress */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    Current Status
                  </h3>
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium border"
                    style={getStatusBadgeColor(selectedPhase.status)}
                  >
                    {selectedPhase.status.name}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    Progress
                  </h3>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{calculateProgress(selectedPhase)}%</span>
                      <span>
                        {getDaysRemaining(selectedPhase)} days remaining
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${calculateProgress(selectedPhase)}%`,
                          backgroundColor: selectedPhase.status.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Timeline
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 p-3 rounded-lg border bg-muted/30">
                    <p className="text-xs font-medium text-muted-foreground">
                      Start Date
                    </p>
                    <p className="text-sm font-semibold">
                      {formatDate(selectedPhase.startAt)}
                    </p>
                  </div>
                  <div className="space-y-2 p-3 rounded-lg border bg-muted/30">
                    <p className="text-xs font-medium text-muted-foreground">
                      End Date
                    </p>
                    <p className="text-sm font-semibold">
                      {formatDate(selectedPhase.endAt)}
                    </p>
                  </div>
                </div>
                <div className="p-3 rounded-lg border bg-muted/30">
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    Duration
                  </p>
                  <p className="text-sm font-semibold">
                    {Math.ceil(
                      (selectedPhase.endAt.getTime() -
                        selectedPhase.startAt.getTime()) /
                        (1000 * 60 * 60 * 24)
                    )}{" "}
                    days
                  </p>
                </div>
              </div>

              {/* Phase Type */}
              <div className="space-y-2 pt-2 border-t">
                <h3 className="text-sm font-semibold text-foreground">
                  Phase Type
                </h3>
                <p className="text-sm font-medium capitalize">
                  {selectedPhase.name.toLowerCase().replace(/\s+/g, " ")}
                </p>
              </div>
                </>
              )}
            </div>
            <DialogFooter>
              {isEditMode ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditMode(false);
                      setEditPhase({
                        name: "",
                        description: "",
                        startAt: "",
                        endAt: "",
                        statusId: "pending",
                      });
                    }}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleUpdatePhase} disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      "Update Phase"
                    )}
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={() => setSelectedPhase(null)}>
                  Close
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Phase</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedPhase?.name}"? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeletePhase} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Content */}
      {viewMode === "roadmap" ? (
        <Card className="shadow-none p-0 -ml-8 -mr-8 border-none ">
          <CardContent className="p-0">
            <div className="h-[95vh] w-full">
              <GanttProvider range={timelineRange} zoom={100}>
                <GanttSidebar>
                  {Object.entries(groupedPhases).map(
                    ([groupName, groupPhases]) => (
                      <GanttSidebarGroup key={groupName} name={groupName}>
                        {groupPhases.map((phase) => {
                          const phaseData = phases.find(
                            (p) => p.id === phase.id
                          ) as ExecutionPhase | undefined;
                          const Icon = phaseData?.icon || CheckSquare;
                          const phaseColor =
                            phaseData?.phaseColor || phase.status.color;
                          return (
                            <div key={phase.id} className="relative group">
                              <GanttSidebarItem
                                feature={phase}
                                className="pl-10 "
                              />
                              <div
                                className="absolute left-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-md shadow-sm transition-all g"
                                style={{
                                  backgroundColor: `${phaseColor}20`,
                                  color: phaseColor,
                                  border: `1px solid ${phaseColor}40`,
                                }}
                              >
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                            </div>
                          );
                        })}
                      </GanttSidebarGroup>
                    )
                  )}
                </GanttSidebar>
                <GanttTimeline>
                  <GanttHeader />
                  <GanttFeatureList>
                    {Object.entries(groupedPhases).map(
                      ([groupName, groupPhases]) => (
                        <GanttFeatureListGroup key={groupName}>
                          <GanttFeatureRow
                            features={groupPhases}
                            getFeatureStyles={(feature) => {
                              const phase = phases.find(
                                (p) => p.id === feature.id
                              ) as ExecutionPhase | undefined;
                              const phaseColor =
                                phase?.phaseColor || feature.status.color;
                              return {
                                borderColor: phaseColor,
                                backgroundColor: `${phaseColor}15`,
                                boxShadow: `0 1px 3px ${phaseColor}20`,
                                onItemClick: () =>
                                  phase && setSelectedPhase(phase),
                              };
                            }}
                            children={(feature) => {
                              const phase = phases.find(
                                (p) => p.id === feature.id
                              ) as ExecutionPhase | undefined;
                              const Icon = phase?.icon || CheckSquare;
                              const phaseColor =
                                phase?.phaseColor || feature.status.color;

                              return (
                                <div className="flex h-full w-full items-center gap-2 rounded-md transition-all  cursor-pointer min-h-12">
                                  <div
                                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md shadow-sm"
                                    style={{
                                      backgroundColor: `${phaseColor}20`,
                                      color: phaseColor,
                                    }}
                                  >
                                    <Icon className="h-3.5 w-3.5" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="truncate text-xs font-semibold">
                                      {feature.name}
                                    </p>
                                    {phase?.description && (
                                      <p className="truncate text-[10px] text-muted-foreground mt-0.5">
                                        {phase.description}
                                      </p>
                                    )}
                                  </div>
                                  <div
                                    className="h-2.5 w-2.5 shrink-0 rounded-full shadow-sm border-2 border-background"
                                    style={{
                                      backgroundColor: feature.status.color,
                                    }}
                                    title={feature.status.name}
                                  />
                                </div>
                              );
                            }}
                          />
                        </GanttFeatureListGroup>
                      )
                    )}
                  </GanttFeatureList>
                  <GanttToday />
                </GanttTimeline>
              </GanttProvider>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 shadow-none bg-transparent">
            <div className="rounded-md">
              <Table >
                <TableHeader>
                  <TableRow className="p-3">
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
                      <TableRow
                        key={phase.id}
                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => setSelectedPhase(phase)}
                      >
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {phase.icon && (
                              <div
                                className="flex h-7 w-7 items-center justify-center rounded"
                                style={{
                                  backgroundColor: `${
                                    phase.phaseColor || phase.status.color
                                  }20`,
                                  color: phase.phaseColor || phase.status.color,
                                }}
                              >
                                <phase.icon className="h-4 w-4" />
                              </div>
                            )}
                            <span>{phase.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {phase.description || "-"}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-auto p-0 hover:bg-transparent"
                              >
                                <span
                                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border cursor-pointer"
                                  style={getStatusBadgeColor(phase.status)}
                                >
                                  {phase.status.name}
                                  <ChevronDown className="h-3 w-3" />
                                </span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                              {statusOptions.map((status) => (
                                <DropdownMenuItem
                                  key={status.id}
                                  onClick={() => handleQuickStatusChange(phase, status.id as PhaseStatus)}
                                  className="flex items-center gap-2"
                                >
                                  {status.id === "pending" && <Clock className="h-3.5 w-3.5 text-amber-500" />}
                                  {status.id === "in-progress" && <Play className="h-3.5 w-3.5 text-blue-500" />}
                                  {status.id === "completed" && <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />}
                                  <span>{status.name}</span>
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                        <TableCell>{formatDate(phase.startAt)}</TableCell>
                        <TableCell>{formatDate(phase.endAt)}</TableCell>
                        <TableCell>
                          <span className="font-medium">{duration} days</span>
                        </TableCell>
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
