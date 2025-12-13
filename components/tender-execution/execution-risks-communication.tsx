"use client";

import { IssuesRisks } from "./issues-risks";
import { ClientCommunication } from "./client-communication";

export function ExecutionRisksCommunication() {
  return (
    <div className="space-y-6">
      <IssuesRisks />
      <ClientCommunication />
    </div>
  );
}

