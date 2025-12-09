"use client";

import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";
const BASE_URL = process.env.NEXT_PUBLIC_API_URL!;
const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig<any>) => {
    // Ensure localStorage is available (client-side only)
    if (typeof window !== "undefined" && window.localStorage) {
      const token = localStorage.getItem("token");

      if (token) {
        // Ensure headers object exists
        if (!config.headers) {
          config.headers = {} as any;
        }
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || "";
      
      // Only clear tokens for authentication-related endpoints
      // This prevents clearing tokens on 401 from other endpoints (e.g., business profile)
      // which might return 401 for authorization/permission reasons, not authentication failures
      const authEndpoints = [
        "/auth/profile",
        "/auth/refresh-token",
      ];
      
      const isAuthEndpoint = authEndpoints.some((endpoint) =>
        requestUrl.includes(endpoint)
      );
      
      // Only clear tokens for auth endpoints where a 401 definitely means invalid token
      // For other endpoints, a 401 might mean "not authorized for this resource"
      // but the token itself is still valid
      if (isAuthEndpoint) {
        // Ensure localStorage is available before removing token
        if (typeof window !== "undefined" && window.localStorage) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
