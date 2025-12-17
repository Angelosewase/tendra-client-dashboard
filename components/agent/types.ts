import React from "react";

export interface AIAction {
  id: "find-insights" | "analyze-document";
  name: string;
  icon: React.ElementType;
  description: string;
  tagline: string;
  whenToUse: string;
}

export interface FocusArea {
  id: string;
  label: string;
  icon: React.ElementType;
  description: string;
}

export interface AnalysisType {
  id: string;
  label: string;
  icon: React.ElementType;
  description: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  size: string;
  externalFileId?: string;
}

export type AssistantState = "initial" | "document-selection" | "workspace" | "processing" | "complete";

