import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Plus, Edit, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface Requirement {
  id: string;
  title: string;
  summary: string;
  type: string;
  priority: string;
  status: "Available" | "Pending";
}

interface RequirementsAnalysisProps {
  requirements: Requirement[];
  onUpdateStatus: (requirementId: string, status: Requirement["status"]) => void;
  onAdd?: (requirement: Omit<Requirement, "id">) => void;
  onEdit?: (requirementId: string, requirement: Omit<Requirement, "id">) => void;
  onDelete?: (requirementId: string) => void;
}

const priorityStyles: Record<string, string> = {
  Critical: "bg-red-100 text-red-800 border-red-200",
  High: "bg-orange-100 text-orange-800 border-orange-200",
  Medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Low: "bg-green-100 text-green-800 border-green-200",
};

const typeStyles: Record<string, string> = {
  Technical: "bg-blue-100 text-blue-800",
  Financial: "bg-purple-100 text-purple-800",
  Legal: "bg-red-100 text-red-800",
  Administrative: "bg-gray-100 text-gray-800",
  Compliance: "bg-green-100 text-green-800",
};

function getPriorityBadge(priority: string) {
  return priorityStyles[priority] ?? priorityStyles.Medium;
}

function getTypeBadge(type: string) {
  return typeStyles[type] ?? typeStyles.Administrative;
}

export function RequirementsAnalysis({
  requirements,
  onUpdateStatus,
  onAdd,
  onEdit,
  onDelete,
}: RequirementsAnalysisProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRequirement, setEditingRequirement] = useState<Requirement | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    type: "Technical",
    priority: "Medium",
    status: "Pending" as "Available" | "Pending",
  });

  const handleOpenAdd = () => {
    setFormData({
      title: "",
      summary: "",
      type: "Technical",
      priority: "Medium",
      status: "Pending",
    });
    setIsAddDialogOpen(true);
  };

  const handleOpenEdit = (requirement: Requirement) => {
    setFormData({
      title: requirement.title,
      summary: requirement.summary,
      type: requirement.type,
      priority: requirement.priority,
      status: requirement.status,
    });
    setEditingRequirement(requirement);
  };

  const handleCloseDialog = () => {
    setIsAddDialogOpen(false);
    setEditingRequirement(null);
    setFormData({
      title: "",
      summary: "",
      type: "Technical",
      priority: "Medium",
      status: "Pending",
    });
  };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.summary.trim()) {
      return;
    }

    if (editingRequirement && onEdit) {
      onEdit(editingRequirement.id, formData);
    } else if (onAdd) {
      onAdd(formData);
    }

    handleCloseDialog();
  };

  const handleDelete = (requirementId: string) => {
    if (onDelete && confirm("Are you sure you want to delete this requirement?")) {
      onDelete(requirementId);
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Requirements Analysis</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Review the tender requirements and confirm when each one becomes available.
            </p>
          </div>
          {onAdd && (
            <Button onClick={handleOpenAdd} size="sm" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Requirement
            </Button>
          )}
        </div>
      </header>

      <div className="px-4 pb-4 space-y-2">
        {requirements.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No requirements yet. Add your first requirement to get started.</p>
          </div>
        ) : (
          requirements.map((requirement) => (
            <article
              key={requirement.id}
              className="border border-border rounded-lg p-4 bg-card/60 backdrop-blur"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                  <StatusIcon status={requirement.status} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${getTypeBadge(requirement.type)}`}>
                      {requirement.type}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full border ${getPriorityBadge(requirement.priority)}`}>
                      {requirement.priority}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">{requirement.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                    {requirement.summary}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-4">
                <Badge
                  variant="outline"
                  className={
                    requirement.status === "Available"
                      ? "border-emerald-200 text-emerald-600 bg-emerald-50"
                      : "border-amber-200 text-amber-600 bg-amber-50"
                  }
                >
                  {requirement.status === "Available" ? "Available" : "Awaiting"}
                </Badge>

                <div className="flex items-center gap-2 ml-auto">
                  {onEdit && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleOpenEdit(requirement)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(requirement.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant={requirement.status === "Available" ? "outline" : "default"}
                    onClick={() =>
                      onUpdateStatus(
                        requirement.id,
                        requirement.status === "Available" ? "Pending" : "Available"
                      )
                    }
                  >
                    {requirement.status === "Available" ? "Mark as Pending" : "Mark as Available"}
                  </Button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isAddDialogOpen || editingRequirement !== null} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingRequirement ? "Edit Requirement" : "Add New Requirement"}
            </DialogTitle>
            <DialogDescription>
              {editingRequirement
                ? "Update the requirement details below."
                : "Add a new requirement to track for this tender."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Company Profile & Compliance"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="summary">Summary *</Label>
              <Textarea
                id="summary"
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="Provide a detailed description of the requirement..."
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger id="type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Technical">Technical</SelectItem>
                    <SelectItem value="Financial">Financial</SelectItem>
                    <SelectItem value="Legal">Legal</SelectItem>
                    <SelectItem value="Administrative">Administrative</SelectItem>
                    <SelectItem value="Compliance">Compliance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) => setFormData({ ...formData, priority: value })}
                >
                  <SelectTrigger id="priority" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Critical">Critical</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: "Available" | "Pending") =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Available">Available</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={!formData.title.trim() || !formData.summary.trim()}>
              {editingRequirement ? "Update" : "Add"} Requirement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatusIcon({ status }: { status: Requirement["status"] }) {
  if (status === "Available") {
    return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
  }

  return <Circle className="w-5 h-5 text-amber-400" />;
}

