"use client";

import { TenderTabProps } from "./types";

export default function TenderOverviewTab({ tender }: TenderTabProps) {
  return (
    <div className="p-4">
      <p className="text-sm text-muted-foreground">
        Overview content placeholder for {tender.title}.
      </p>
    </div>
  );
}

