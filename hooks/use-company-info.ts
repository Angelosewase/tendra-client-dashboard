"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  BusinessService,
  CompanyData,
  UpdateCompanyDataDto,
} from "../services/business.service";

const businessService = new BusinessService();

const QUERY_KEYS = {
  companyProfile: ["company-profile"],
  companyInfo: (id: string) => ["company-info", id],
};

export const useCompanyProfile = () => {
  return useQuery({
    queryKey: QUERY_KEYS.companyProfile,
    queryFn: async () => {
      const businesses = await businessService.getProfile();
      return businesses[0] || null;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCompanyInfo = (id: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.companyInfo(id),
    queryFn: () => businessService.getBusiness(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

export const useUpdateCompanyInfo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateCompanyDataDto;
    }) => {
      return await businessService.updateBusiness(id, data);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.companyProfile,
      });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.companyInfo(variables.id),
      });
      toast.success("Company information updated successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        "Failed to update company information";
      toast.error(errorMessage);
    },
  });
};

export const useCreateCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<CompanyData>) => {
      return await businessService.createBusiness(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.companyProfile,
      });
      toast.success("Company created successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to create company";
      toast.error(errorMessage);
    },
  });
};

