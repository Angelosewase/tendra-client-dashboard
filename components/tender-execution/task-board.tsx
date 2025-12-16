"use client";

import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useAuthContext } from "@/contexts/auth-context";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  KanbanProvider,
  KanbanBoard,
  KanbanHeader,
  KanbanCards,
  KanbanCard,
} from "@/components/kibo-ui/kanban";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { DatePicker } from "@/components/ui/date-picker";
import {
  Clock,
  User,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Calendar,
  FileText,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

export interface Task extends Record<string, unknown> {
  id: string;
  name: string;
  column: string;
  title: string;
  assignedTo: string;
  priority: "low" | "medium" | "high" | "critical";
  dueDate: Date;
  notes?: string;
}

interface TaskBoardProps {
  tenderId?: Id<"tenders">;
  tasks?: Task[]; // Optional prop for backward compatibility, but will be ignored if tenderId is provided
}

// Helper function to transform Convex task to component format
const transformTask = (convexTask: {
  _id: Id<"tasks">;
  _creationTime: number;
  tenderId: Id<"tenders">;
  userId: string;
  title: string;
  column: string;
  assignedTo: string;
  priority: "low" | "medium" | "high" | "critical";
  dueDate: number;
  notes?: string;
}): Task => {
  return {
    id: convexTask._id,
    name: convexTask.title,
    column: convexTask.column,
    title: convexTask.title,
    assignedTo: convexTask.assignedTo,
    priority: convexTask.priority,
    dueDate: new Date(convexTask.dueDate),
    notes: convexTask.notes,
  };
};


const columns = [
  { id: "todo", name: "To Do" },
  { id: "in-progress", name: "In Progress" },
  { id: "review", name: "Review" },
  { id: "done", name: "Done" },
];

const getPriorityBadge = (priority: Task["priority"]) => {
  const variants = {
    critical: "destructive",
    high: "default",
    medium: "secondary",
    low: "outline",
  } as const;

  return (
    <Badge variant={variants[priority]} className="text-xs">
      {priority}
    </Badge>
  );
};

const getDaysUntilDue = (dueDate: Date) => {
  const days = differenceInDays(dueDate, new Date());
  if (days < 0) return { text: `Overdue by ${Math.abs(days)} days`, isUrgent: true };
  if (days <= 3) return { text: `Due in ${days} days`, isUrgent: true };
  return { text: `Due ${format(dueDate, "MMM d")}`, isUrgent: false };
};

export function TaskBoard({ tenderId, tasks: initialTasks }: TaskBoardProps) {
  const { user } = useAuthContext();

  // Fetch tasks from Convex if tenderId is provided
  const convexTasks = useQuery(
    api.execution.getTasksByTender,
    tenderId ? { tenderId } : "skip"
  );

  // Transform Convex tasks to component format
  const tasksFromConvex = useMemo(() => {
    if (!convexTasks) return [];
    return convexTasks.map(transformTask);
  }, [convexTasks]);

  // Use Convex data if available, otherwise fall back to initialTasks (for backward compatibility)
  const [tasks, setTasks] = useState<Task[]>(initialTasks || []);

  // Update local state when Convex data changes
  useEffect(() => {
    if (tenderId && tasksFromConvex) {
      setTasks(tasksFromConvex);
    } else if (!tenderId && initialTasks) {
      setTasks(initialTasks);
    }
  }, [tenderId, tasksFromConvex, initialTasks]);

  // Mutations
  const createTaskMutation = useMutation(api.execution.createTask);
  const updateTaskMutation = useMutation(api.execution.updateTask);
  const deleteTaskMutation = useMutation(api.execution.deleteTask);
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    assignedTo: "",
    priority: "medium" as Task["priority"],
    dueDate: undefined as Date | undefined,
    column: "todo",
    notes: "",
  });

  const handleAddTask = () => {
    setEditingTask(null);
    setFormData({
      title: "",
      assignedTo: "",
      priority: "medium",
      dueDate: undefined,
      column: "todo",
      notes: "",
    });
    setFormDialogOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      assignedTo: task.assignedTo,
      priority: task.priority,
      dueDate: task.dueDate,
      column: task.column,
      notes: task.notes || "",
    });
    setFormDialogOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) {
      return;
    }

    if (tenderId && user?.id) {
      // Use Convex mutation
      try {
        await deleteTaskMutation({
          taskId: taskId as Id<"tasks">,
          userId: user.id,
        });
        toast.success("Task deleted successfully");
      } catch (error) {
        console.error("Failed to delete task:", error);
        toast.error("Failed to delete task");
      }
    } else {
      // Fallback for local state (backward compatibility)
      setTasks(tasks.filter((t) => t.id !== taskId));
    }
  };

  const handleViewTask = (task: Task) => {
    setSelectedTask(task);
    setDetailDialogOpen(true);
  };

  const handleSaveTask = async () => {
    if (!formData.title || !formData.assignedTo || !formData.dueDate) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!user?.id) {
      toast.error("User not authenticated");
      return;
    }

    if (!tenderId) {
      toast.error("Tender ID is required");
      return;
    }

    try {
      const dueDateTimestamp = formData.dueDate.getTime();

      if (editingTask) {
        // Update existing task
        await updateTaskMutation({
          taskId: editingTask.id as Id<"tasks">,
          userId: user.id,
          title: formData.title,
          column: formData.column,
          assignedTo: formData.assignedTo,
          priority: formData.priority,
          dueDate: dueDateTimestamp,
          notes: formData.notes || null,
        });
        toast.success("Task updated successfully");
      } else {
        // Create new task
        await createTaskMutation({
          tenderId,
          userId: user.id,
          title: formData.title,
          column: formData.column,
          assignedTo: formData.assignedTo,
          priority: formData.priority,
          dueDate: dueDateTimestamp,
          notes: formData.notes,
        });
        toast.success("Task created successfully");
      }

      setFormDialogOpen(false);
      setEditingTask(null);
    } catch (error) {
      console.error("Failed to save task:", error);
      toast.error("Failed to save task");
    }
  };

  const handleDragEnd = async (newTasks: Task[]) => {
    // Update local state immediately for responsive UI
    setTasks(newTasks);

    if (!tenderId || !user?.id) {
      // Fallback for local state (backward compatibility)
      return;
    }

    // Find tasks that changed columns
    const changedTasks: Array<{ taskId: Id<"tasks">; newColumn: string; title: string }> = [];
    
    for (const newTask of newTasks) {
      const oldTask = tasks.find((t) => t.id === newTask.id);
      if (oldTask && oldTask.column !== newTask.column) {
        changedTasks.push({
          taskId: newTask.id as Id<"tasks">,
          newColumn: newTask.column,
          title: newTask.title,
        });
      }
    }

    // Update each changed task in the database
    for (const { taskId, newColumn, title } of changedTasks) {
      try {
        await updateTaskMutation({
          taskId,
          userId: user.id,
          column: newColumn,
        });
      } catch (error) {
        console.error(`Failed to update task "${title}":`, error);
        toast.error(`Failed to move task "${title}"`);
        // The Convex query will automatically sync the correct state
      }
    }
  };


  return (
    <Card className="p-0 border-none shadow-none bg-transparent">
      <CardHeader className="">
        <div className="flex items-center justify-between">
          {/* <CardTitle>Task Board</CardTitle> */}
          <Button onClick={handleAddTask} size="sm" className="ml-auto">
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[600px]  pb-6">
          <KanbanProvider
            columns={columns}
            data={tasks}
            onDataChange={handleDragEnd}
            onDragEnd={(event) => {
              console.log("Task moved:", event);
            }}
          >
            {(column) => (
              <KanbanBoard key={column.id} id={column.id}>
                <KanbanHeader>{column.name}</KanbanHeader>
                <KanbanCards id={column.id}>
                  {(task) => {
                    const typedTask = task as unknown as Task;
                    return (
                      <KanbanCard
                        key={typedTask.id}
                        id={typedTask.id}
                        name={typedTask.name}
                        column={typedTask.column}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div
                              className="flex-1 cursor-pointer"
                              onClick={() => handleViewTask(typedTask)}
                            >
                              <p className="font-medium text-sm">{typedTask.title}</p>
                            </div>
                            <div className="flex items-center gap-1">
                              {getPriorityBadge(typedTask.priority)}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                    }}
                                  >
                                    <MoreVertical className="h-3 w-3" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" onCloseAutoFocus={(e) => e.preventDefault()}>
                                  <DropdownMenuItem
                                    onSelect={(e) => {
                                      e.preventDefault();
                                      handleEditTask(typedTask);
                                    }}
                                  >
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onSelect={(e) => {
                                      e.preventDefault();
                                      handleDeleteTask(typedTask.id);
                                    }}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                          <div
                            className="cursor-pointer space-y-2"
                            onClick={() => handleViewTask(typedTask)}
                          >
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <User className="h-3 w-3" />
                              <span>{typedTask.assignedTo}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <Clock className="h-3 w-3" />
                              <span
                                className={
                                  getDaysUntilDue(typedTask.dueDate).isUrgent
                                    ? "text-destructive font-medium"
                                    : ""
                                }
                              >
                                {getDaysUntilDue(typedTask.dueDate).text}
                              </span>
                            </div>
                          </div>
                        </div>
                      </KanbanCard>
                    );
                  }}
                </KanbanCards>
              </KanbanBoard>
            )}
          </KanbanProvider>
        </div>
      </CardContent>

      {/* Add/Edit Task Dialog */}
      <Dialog
        open={formDialogOpen}
        onOpenChange={(open) => {
          setFormDialogOpen(open);
          if (!open) {
            setEditingTask(null);
            setFormData({
              title: "",
              assignedTo: "",
              priority: "medium",
              dueDate: undefined,
              column: "todo",
              notes: "",
            });
          }
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTask ? "Edit Task" : "Create New Task"}
            </DialogTitle>
            <DialogDescription>
              {editingTask
                ? "Update the task details below."
                : "Fill in the details to create a new task."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">
                Task Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="task-title"
                placeholder="Enter task title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="bg-background"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-assigned">
                  Assigned To <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="task-assigned"
                  placeholder="Enter assignee name"
                  value={formData.assignedTo}
                  onChange={(e) =>
                    setFormData({ ...formData, assignedTo: e.target.value })
                  }
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="task-priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) =>
                    setFormData({ ...formData, priority: value as Task["priority"] })
                  }
                >
                  <SelectTrigger id="task-priority" className="bg-background w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-due-date">
                  Due Date <span className="text-destructive">*</span>
                </Label>
                <DatePicker
                  value={formData.dueDate}
                  onChange={(date) => setFormData({ ...formData, dueDate: date })}
                  placeholder="Select due date"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="task-column">Status</Label>
                <Select
                  value={formData.column}
                  onValueChange={(value) =>
                    setFormData({ ...formData, column: value })
                  }
                >
                  <SelectTrigger id="task-column" className="bg-background w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map((col) => (
                      <SelectItem key={col.id} value={col.id}>
                        {col.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-notes">Notes</Label>
              <Textarea
                id="task-notes"
                placeholder="Add any additional notes or details..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={4}
                className="bg-background resize-none"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setFormDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveTask}>
              {editingTask ? "Update" : "Create"} Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedTask && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <DialogTitle className="text-xl mb-2">
                      {selectedTask.title}
                    </DialogTitle>
                    <div className="flex items-center gap-2">
                      {getPriorityBadge(selectedTask.priority)}
                      <Badge variant="outline" className="text-xs">
                        {columns.find((c) => c.id === selectedTask.column)?.name}
                      </Badge>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setDetailDialogOpen(false);
                          handleEditTask(selectedTask);
                        }}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => {
                          setDetailDialogOpen(false);
                          handleDeleteTask(selectedTask.id);
                        }}
                        className="text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <User className="h-4 w-4" />
                      <span className="font-medium">Assigned To</span>
                    </div>
                    <p className="text-sm font-medium">{selectedTask.assignedTo}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span className="font-medium">Due Date</span>
                    </div>
                    <p
                      className={`text-sm font-medium ${
                        getDaysUntilDue(selectedTask.dueDate).isUrgent
                          ? "text-destructive"
                          : ""
                      }`}
                    >
                      {format(selectedTask.dueDate, "PPP")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getDaysUntilDue(selectedTask.dueDate).text}
                    </p>
                  </div>
                </div>

                {selectedTask.notes && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="h-4 w-4" />
                      <span className="font-medium">Notes</span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap bg-muted/50 p-3 rounded-md">
                      {selectedTask.notes}
                    </p>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDetailDialogOpen(false);
                    handleEditTask(selectedTask);
                  }}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Task
                </Button>
                <Button onClick={() => setDetailDialogOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

