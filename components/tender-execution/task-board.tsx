"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  KanbanProvider,
  KanbanBoard,
  KanbanHeader,
  KanbanCards,
  KanbanCard,
} from "@/components/kibo-ui/kanban";
import { Badge } from "@/components/ui/badge";
import { Clock, User, AlertTriangle } from "lucide-react";
import { format, differenceInDays } from "date-fns";

export interface Task extends Record<string, unknown> {
  id: string;
  name: string;
  column: string;
  title: string;
  assignedTo: string;
  priority: "low" | "medium" | "high" | "critical";
  dueDate: Date;
  dependencies?: string[];
  notes?: string;
}

interface TaskBoardProps {
  tasks?: Task[];
}

const defaultTasks: Task[] = [
  {
    id: "t1",
    name: "Prepare mobilization plan",
    column: "todo",
    title: "Prepare mobilization plan",
    assignedTo: "John Doe",
    priority: "high",
    dueDate: new Date(2024, 0, 20),
  },
  {
    id: "t2",
    name: "Hire project team members",
    column: "in-progress",
    title: "Hire project team members",
    assignedTo: "Jane Smith",
    priority: "critical",
    dueDate: new Date(2024, 0, 25),
    dependencies: ["t1"],
  },
  {
    id: "t3",
    name: "Set up project office",
    column: "in-progress",
    title: "Set up project office",
    assignedTo: "Bob Johnson",
    priority: "medium",
    dueDate: new Date(2024, 1, 5),
  },
  {
    id: "t4",
    name: "Procure initial materials",
    column: "review",
    title: "Procure initial materials",
    assignedTo: "Alice Brown",
    priority: "high",
    dueDate: new Date(2024, 1, 10),
  },
  {
    id: "t5",
    name: "Complete first milestone",
    column: "done",
    title: "Complete first milestone",
    assignedTo: "John Doe",
    priority: "critical",
    dueDate: new Date(2024, 0, 15),
  },
];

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

export function TaskBoard({ tasks = defaultTasks }: TaskBoardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Task Board</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[600px]">
          <KanbanProvider
            columns={columns}
            data={tasks}
            onDragEnd={(event) => {
              // Handle task status update
              console.log("Task moved:", event);
            }}
          >
            {(column) => (
              <KanbanBoard key={column.id} id={`board-${column.id}`}>
                <KanbanHeader>{column.name}</KanbanHeader>
                <KanbanCards id={column.id}>
                  {(task) => {
                    const typedTask = task as unknown as Task;
                    return (
                      <KanbanCard key={typedTask.id} id={typedTask.id} name={typedTask.name} column={typedTask.column}>
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium text-sm flex-1">{typedTask.title}</p>
                            {getPriorityBadge(typedTask.priority)}
                          </div>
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
                          {typedTask.dependencies && typedTask.dependencies.length > 0 && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <AlertTriangle className="h-3 w-3" />
                              <span>{typedTask.dependencies.length} dependency(ies)</span>
                            </div>
                          )}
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
    </Card>
  );
}

