"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ReactNode, useEffect, useState } from "react";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Get token from localStorage
    if (typeof window !== "undefined" && window.localStorage) {
      const storedToken = localStorage.getItem("token");
      setToken(storedToken);
    }

    // Listen for storage changes (e.g., login/logout)
    const handleStorageChange = () => {
      if (typeof window !== "undefined" && window.localStorage) {
        const storedToken = localStorage.getItem("token");
        setToken(storedToken);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}