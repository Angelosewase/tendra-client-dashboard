"use client";

import { useAuth } from "@/hooks/use-auth";
import React from "react";
import { WelcomeSection } from "@/components/dashboard/welcome-section";

function DashboardPage() {
  const { user } = useAuth();
  const userName = user?.firstName || "User";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="-m-4">

      {/* Welcome Section */}
      <WelcomeSection />
    </div>
  );
}

export default DashboardPage;
