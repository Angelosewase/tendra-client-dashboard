"use client";

import { AwardSnapshot } from "./award-snapshot";
import { ExecutionRoadmap } from "./execution-roadmap";
import { TenderTabProps } from "../tender/types";

interface ExecutionOverviewProps extends TenderTabProps {
  contractPeriod?: { start: string; end: string };
  deliveryDeadline?: string;
  contractReference?: string;
}

export function ExecutionOverview({
  tender,
  contractPeriod,
  deliveryDeadline,
  contractReference,
}: ExecutionOverviewProps) {
  return (
    <div className="space-y-6">
      <AwardSnapshot
        tender={tender}
        contractPeriod={contractPeriod}
        deliveryDeadline={deliveryDeadline}
        contractReference={contractReference}
      />
      <ExecutionRoadmap />
    </div>
  );
}

