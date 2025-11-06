"use client";

import { TenderTabProps } from "./types";

export default function TenderSubmissionTab({ tender }: TenderTabProps) {
  return (
    <div className="p-4">
      <p className="text-sm text-muted-foreground">
        Submission details placeholder for {tender.title}.
      </p>
    </div>
  );
}

