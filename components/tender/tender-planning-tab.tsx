"use client";

import { TenderTabProps } from "./types";

export default function TenderPlanningTab({ tender }: TenderTabProps) {
  return (
    <div className="p-4">
      <p className="text-sm text-muted-foreground">
        Planning workflows placeholder for {tender.title}.
      </p>
    </div>
  );
}

