"use client";

import { TenderTabProps } from "./types";

export default function TenderNotesTab({ tender }: TenderTabProps) {
  return (
    <div className="p-4">
      <p className="text-sm text-muted-foreground">
        Notes and comments placeholder for {tender.title}.
      </p>
    </div>
  );
}

