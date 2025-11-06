"use client";

import { TenderTabProps } from "./types";

export default function TenderDocumentsTab({ tender }: TenderTabProps) {
  return (
    <div className="p-4">
      <p className="text-sm text-muted-foreground">
        Documents management placeholder for {tender.title}.
      </p>
    </div>
  );
}

