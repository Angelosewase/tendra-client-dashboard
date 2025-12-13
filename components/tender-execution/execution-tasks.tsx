"use client";

import { MilestonesManager } from "./milestones-manager";
import { TaskBoard } from "./task-board";

export function ExecutionTasks() {
  return (
    <div className="space-y-6">
      <MilestonesManager />
      <TaskBoard />
    </div>
  );
}

