import api from "../lib/api";

export type AnalysisType =
  | "comprehensive"
  | "quick"
  | "eligibility"
  | "technical"
  | "financial"
  | "compliance";

export type FocusArea = "budget" | "timeline" | "requirements" | "risks" | "eligibility";

export interface FindInsightsParams {
  text?: string;
  fileId?: string;
  focusAreas?: FocusArea[];
}

export interface AnalyzeDocumentParams {
  text?: string;
  fileId?: string;
  analysisType?: AnalysisType;
  customQuestions?: string[];
}

export interface FindInsightsFromFileParams {
  file: File;
  focusAreas?: FocusArea[];
}

export interface AnalyzeDocumentFromFileParams {
  file: File;
  analysisType?: AnalysisType;
  customQuestions?: string[];
}

export interface TenderData {
  // Tender metadata / identification
  procuringEntityName?: string;
  tenderReferenceNumber?: string;
  tenderTitle?: string;
  dateOfIssue?: Date | string;
  deadlineForSubmission?: Date | string;
  tenderOpeningDate?: Date | string;
  submissionAddress?: string;

  // Contact details (object or string)
  contactDetails?: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
  } | string;

  // Scope / Requirements
  scopeOfWork?: string;
  technicalSpecifications?: string[] | string;
  locationOfWork?: string;

  // Timeframe (object or string)
  timeframe?: {
    start?: Date | string;
    end?: Date | string;
    durationText?: string;
  } | string;

  // Budget (object or string)
  estimatedBudget?: {
    amount?: number;
    currency?: string;
    raw?: string;
  } | string;

  // Bill of Quantities (array or string)
  billOfQuantities?: Array<{
    item?: string;
    description?: string;
    quantity?: number;
    unit?: string;
    rate?: number;
    total?: number;
  }> | string;

  // Eligibility, Compliance & Bidder Requirements
  eligibilityCriteria?: string[] | string;
  requiredBidderDocumentation?: string[] | string;

  // Bid Security (object or string)
  bidSecurity?: {
    amount?: number;
    currency?: string;
    validity?: string;
    raw?: string;
  } | string;

  bidValidityPeriod?: string;
  currencyOfBid?: string;
  requiredSubmittals?: string[] | string;
  legalContractConditions?: string;

  // Award & Evaluation Criteria
  evaluationCriteria?: string[] | string;
  submissionRequirements?: string[] | string;

  // Lotting (array or string)
  lotting?: string | Array<{
    lotNumber?: string;
    title?: string;
    description?: string;
  }>;

  // Post-Award / Contractual Info
  contractType?: string;
  paymentTerms?: string[] | string;
  performanceBonds?: string[] | string;
  subcontractingRules?: string;

  // Administrative / Procedural Info
  languageRequirement?: string;

  // Pre-Bid Meeting (object or string)
  preBidMeetingDetails?: {
    date?: Date | string;
    location?: string;
    attendanceRequired?: boolean;
    raw?: string;
  } | string;

  amendments?: string[] | string;
  tenderSubmissionLotNumber?: string;
}

export interface ExtractTenderResponse {
  data: TenderData;
  metadata?: {
    extractionDate?: string;
    model?: string;
  };
}

export class AgentService {
  /**
   * Find insights from tender document using text or file ID
   * Returns markdown analysis
   */
  async findInsights(params: FindInsightsParams): Promise<string> {
    try {
      const response = await api.post<string>(
        "/tender-extraction/find-insights",
        {
          text: params.text,
          fileId: params.fileId,
          focusAreas: params.focusAreas,
        },
        {
          responseType: "text",
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find insights from uploaded file
   * Returns markdown analysis
   */
  async findInsightsFromFile(params: FindInsightsFromFileParams): Promise<string> {
    try {
      const formData = new FormData();
      formData.append("file", params.file);
      
      if (params.focusAreas && params.focusAreas.length > 0) {
        formData.append("focusAreas", JSON.stringify(params.focusAreas));
      }

      const response = await api.post<string>(
        "/tender-extraction/find-insights-from-file",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          responseType: "text",
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Analyze document using text or file ID
   * Returns markdown analysis
   */
  async analyzeDocument(params: AnalyzeDocumentParams): Promise<string> {
    try {
      const response = await api.post<string>(
        "/tender-extraction/analyze-document",
        {
          text: params.text,
          fileId: params.fileId,
          analysisType: params.analysisType || "comprehensive",
          customQuestions: params.customQuestions,
        },
        {
          responseType: "text",
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Analyze document from uploaded file
   * Returns markdown analysis
   */
  async analyzeDocumentFromFile(params: AnalyzeDocumentFromFileParams): Promise<string> {
    try {
      const formData = new FormData();
      formData.append("file", params.file);
      formData.append("analysisType", params.analysisType || "comprehensive");
      
      if (params.customQuestions && params.customQuestions.length > 0) {
        formData.append("customQuestions", JSON.stringify(params.customQuestions));
      }

      const response = await api.post<string>(
        "/tender-extraction/analyze-document-from-file",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          responseType: "text",
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Extract tender data from text
   * Returns structured tender data
   */
  async extractFromText(text: string): Promise<ExtractTenderResponse> {
    try {
      const response = await api.post<ExtractTenderResponse>(
        "/tender-extraction/extract-from-text",
        { text }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Extract tender data from uploaded file
   * Returns structured tender data
   */
  async extractFromFile(file: File): Promise<ExtractTenderResponse> {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post<ExtractTenderResponse>(
        "/tender-extraction/extract-from-file",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new AgentService();

