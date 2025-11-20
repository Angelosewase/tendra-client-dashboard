"use client";

import { useAuth } from "@/hooks/use-auth";
import React from "react";
import { WelcomeSection } from "@/components/dashboard/welcome-section";
import { ImmediateDeadlines } from "@/components/dashboard/immediate-deadlines";
import { TenderPipelineOverview } from "@/components/dashboard/tender-pipeline-overview";
import { QuickActions } from "@/components/dashboard/quick-actions";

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

      {/* Main Content Grid */}
      <div className="px-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
          {/* Left Side - 2/3 width: Immediate Deadlines and Tender Pipeline Overview */}
          <div className="col-span-2 lg:col-span-2 space-y-6 grid grid-cols-1 lg:grid-cols-[30%_70%] gap-4">
            <QuickActions />
            <ImmediateDeadlines />
            <TenderPipelineOverview />
          </div>

          {/* Right Side - 1/3 width: Quick Actions */}
          <div className="lg:col-span-1">
            the ai chat bot 
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
