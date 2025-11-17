"use client";

import { ResourceProcurement } from "./resource-procurement";
import { DeliverablesTracker } from "./deliverables-tracker";

export function ExecutionResources() {
  return (
    <div className="space-y-6">
      <ResourceProcurement />
      <DeliverablesTracker />
    </div>
  );
}

