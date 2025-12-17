import {
  Sparkles,
  FileSearch,
  DollarSign,
  Calendar,
  AlertTriangle,
  ListChecks,
  Zap,
  Shield,
  ClipboardCheck,
  Wrench,
} from "lucide-react";
import { AIAction, FocusArea, AnalysisType, Document } from "./types";

export const aiActions: AIAction[] = [
  {
    id: "find-insights",
    name: "Find Insights",
    icon: Sparkles,
    description: "Get a quick overview to decide if a tender is worth pursuing.",
    tagline: "Quick Decision Making",
    whenToUse: "When you want a fast go/no-go decision",
  },
  {
    id: "analyze-document",
    name: "Analyze Document",
    icon: FileSearch,
    description: "Deep dive analysis for comprehensive understanding of a tender.",
    tagline: "Deep Dive Analysis",
    whenToUse: "When you're seriously considering bidding",
  },
];

export const focusAreas: FocusArea[] = [
  { id: "budget", label: "Budget", icon: DollarSign, description: "Financial requirements and constraints" },
  { id: "timeline", label: "Timeline", icon: Calendar, description: "Key dates and deadlines" },
  { id: "risks", label: "Risks", icon: AlertTriangle, description: "Potential issues and challenges" },
  { id: "requirements", label: "Requirements", icon: ListChecks, description: "Essential criteria to meet" },
];

export const analysisTypes: AnalysisType[] = [
  { id: "comprehensive", label: "Comprehensive", icon: FileSearch, description: "Full analysis of all aspects" },
  { id: "quick", label: "Quick", icon: Zap, description: "Essential highlights only" },
  { id: "eligibility", label: "Eligibility Check", icon: ClipboardCheck, description: "Verify if you qualify" },
  { id: "technical", label: "Technical Requirements", icon: Wrench, description: "Technical specs and needs" },
  { id: "financial", label: "Financial Analysis", icon: DollarSign, description: "Budget and pricing details" },
  { id: "compliance", label: "Compliance Check", icon: Shield, description: "Regulatory requirements" },
];

export const mockDocuments: Document[] = [
  { id: "1", name: "Infrastructure_Development_Proposal.pdf", type: "PDF", uploadedAt: "2 days ago", size: "2.4 MB" },
  { id: "2", name: "Tender_Requirements_2024.docx", type: "DOCX", uploadedAt: "1 week ago", size: "1.8 MB" },
  { id: "3", name: "Healthcare_Equipment_Supply.doc", type: "DOC", uploadedAt: "2 weeks ago", size: "3.1 MB" },
  { id: "4", name: "IT_Services_Contract.pdf", type: "PDF", uploadedAt: "3 weeks ago", size: "4.2 MB" },
  { id: "5", name: "Construction_Bid_Documents.pdf", type: "PDF", uploadedAt: "1 month ago", size: "5.6 MB" },
  { id: "6", name: "Software_Licensing_Agreement.docx", type: "DOCX", uploadedAt: "1 month ago", size: "890 KB" },
];

