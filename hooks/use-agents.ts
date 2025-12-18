"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import agentService, {
  FindInsightsParams,
  AnalyzeDocumentParams,
  FindInsightsFromFileParams,
  AnalyzeDocumentFromFileParams,
} from "../services/agent.service";

export const useAgents = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isFindingInsights, setIsFindingInsights] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  /**
   * Find insights from tender document using text or file ID
   */
  const findInsights = async (params: FindInsightsParams): Promise<string | null> => {
    try {
      setIsFindingInsights(true);
      setIsLoading(true);

      if (!params.text && !params.fileId) {
        toast.error("Please provide either text or fileId");
        return null;
      }

      const result = await agentService.findInsights(params);
      return result;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to find insights. Please try again.";
      toast.error(errorMessage);
      return null;
    } finally {
      setIsFindingInsights(false);
      setIsLoading(false);
    }
  };

  /**
   * Find insights from uploaded file
   */
  const findInsightsFromFile = async (
    params: FindInsightsFromFileParams
  ): Promise<string | null> => {
    try {
      setIsFindingInsights(true);
      setIsLoading(true);

      const result = await agentService.findInsightsFromFile(params);
      toast.success("Insights generated successfully");
      return result;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to find insights from file. Please try again.";
      toast.error(errorMessage);
      return null;
    } finally {
      setIsFindingInsights(false);
      setIsLoading(false);
    }
  };

  /**
   * Analyze document using text or file ID
   */
  const analyzeDocument = async (params: AnalyzeDocumentParams): Promise<string | null> => {
    try {
      setIsAnalyzing(true);
      setIsLoading(true);

      if (!params.text && !params.fileId) {
        toast.error("Please provide either text or fileId");
        return null;
      }

      const result = await agentService.analyzeDocument(params);
      return result;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to analyze document. Please try again.";
      toast.error(errorMessage);
      return null;
    } finally {
      setIsAnalyzing(false);
      setIsLoading(false);
    }
  };

  /**
   * Analyze document from uploaded file
   */
  const analyzeDocumentFromFile = async (
    params: AnalyzeDocumentFromFileParams
  ): Promise<string | null> => {
    try {
      setIsAnalyzing(true);
      setIsLoading(true);

      const result = await agentService.analyzeDocumentFromFile(params);
      toast.success("Document analysis completed successfully");
      return result;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to analyze document from file. Please try again.";
      toast.error(errorMessage);
      return null;
    } finally {
      setIsAnalyzing(false);
      setIsLoading(false);
    }
  };

  return {
    findInsights,
    findInsightsFromFile,
    analyzeDocument,
    analyzeDocumentFromFile,
    isLoading,
    isFindingInsights,
    isAnalyzing,
  };
};

