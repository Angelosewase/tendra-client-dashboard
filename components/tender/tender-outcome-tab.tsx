"use client";

import { TenderTabProps } from "./types";

export default function TenderOutcomeTab({ tender }: TenderTabProps) {
  return (
    <div className="p-4">
      <p className="text-sm text-muted-foreground">
        Outcome and insights placeholder for {tender.title}.
      </p>
    </div>
  );
}

