export type TenderLifecycleStatus =
  | "Draft"
  | "Preparation"
  | "Ready"
  | "Submitted"
  | "Awarded"
  | "Lost"
  | "Cancelled"
  | "Archived"
  | "Trashed";

export interface TenderDetails {
  id: string;
  title: string;
  referenceCode: string;
  client: string;
  category: string;
  value: number;
  currency: string;
  status: TenderLifecycleStatus;
  submissionDeadline: string;
  publishedDate?: string;
  clarificationDeadline?: string;
  openingDate?: string;
  evaluationDate?: string;
  awardDate?: string;
  tenderType?: string;
  country?: string;
  region?: string;
  description?: string;
  progress?: number;
  phase?: string;
  notes?: string;
  outcome?: string;
  outcomeDate?: string;
  lossReason?: string;
  outcomeComments?: string;
  outcomeInsights?: string;
}

export interface TenderTabProps {
  tender: TenderDetails;
  tenderId?: any;
}

