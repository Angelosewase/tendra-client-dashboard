"use client";

import { ActivityLog } from "./activity-log";
import { CloseoutManager } from "./closeout-manager";

export function ExecutionActivityCloseout() {
  return (
    <div className="space-y-6">
      <ActivityLog />
      <CloseoutManager />
    </div>
  );
}

