"use client";

import { TenderTabProps } from "./types";

export default function TenderExecutionTab({ tender }: TenderTabProps) {
  return (
    <div className="p-4">
      <p className="text-sm text-muted-foreground">
        Execution tracking placeholder for {tender.title}.
      </p>
    </div>
  );
}

