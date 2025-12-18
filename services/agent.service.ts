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
}

export default new AgentService();

