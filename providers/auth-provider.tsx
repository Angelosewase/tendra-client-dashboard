"use client";

import { useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AuthContext, User, AuthContextType } from "@/contexts/auth-context";
import api from "@/lib/api";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!user && !!token;

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Ensure localStorage is available (client-side only)
        if (typeof window !== "undefined" && window.localStorage) {
          const storedToken = localStorage.getItem("token");
          const storedUser = localStorage.getItem("user");

          if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
          }
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const setAuth = (userData: User, userToken: string) => {
    // Ensure localStorage is available before storing
    if (typeof window !== "undefined" && window.localStorage) {
      // Store in localStorage
      localStorage.setItem("token", userToken);
      localStorage.setItem("user", JSON.stringify(userData));
    }
    
    // Update state
    setToken(userToken);
    setUser(userData);
  };

  const logout = () => {
    // Clear localStorage if available
    if (typeof window !== "undefined" && window.localStorage) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    
    // Clear state
    setToken(null);
    setUser(null);
    
    // Redirect to login
    router.push("/login");
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    logout,
    setAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
