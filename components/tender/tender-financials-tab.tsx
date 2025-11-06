"use client";

import { TenderTabProps } from "./types";

export default function TenderFinancialsTab({ tender }: TenderTabProps) {
  return (
    <div className="p-4">
      <p className="text-sm text-muted-foreground">
        Financial overview placeholder for {tender.title}.
      </p>
    </div>
  );
}

