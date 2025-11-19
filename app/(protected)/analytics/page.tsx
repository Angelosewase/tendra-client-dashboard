"use client";

import React from "react";
import { useAuth } from "@/hooks/use-auth";
import { AnalyticsTabs, TabPanel } from "@/components/analytics/analytics-tabs";
import { PerformanceScorecard } from "@/components/analytics/performance-scorecard";
import { TenderPerformance } from "@/components/analytics/tender-performance";
import { FinancialPerformance } from "@/components/analytics/financial-performance";
import { OperationalEfficiency } from "@/components/analytics/operational-efficiency";
import { DocumentCompliance } from "@/components/analytics/document-compliance";
import { BidPreparationEfficiency } from "@/components/analytics/bid-preparation-efficiency";
import { ClientMarketInsights } from "@/components/analytics/client-market-insights";
import { RiskInsights } from "@/components/analytics/risk-insights";

export default function AnalyticsPage() {
  const { user } = useAuth();
  const userName = user?.firstName || "User";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-6 p-6">
      {/* Analytics Tabs */}
      <AnalyticsTabs defaultTab="overview">
        {/* Overview Tab */}
        <TabPanel tabId="overview">
          <div className="space-y-6">
            <PerformanceScorecard />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TenderPerformance />
              <FinancialPerformance />
            </div>
          </div>
        </TabPanel>

        {/* Tender Performance Tab */}
        <TabPanel tabId="tender">
          <div className="space-y-6">
            <TenderPerformance />
            <BidPreparationEfficiency />
          </div>
        </TabPanel>

        {/* Financial Tab */}
        <TabPanel tabId="financial">
          <div className="space-y-6">
            <FinancialPerformance />
          </div>
        </TabPanel>

        {/* Operations Tab */}
        <TabPanel tabId="operations">
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <OperationalEfficiency />
              <DocumentCompliance />
            </div>
          </div>
        </TabPanel>

        {/* Market & Risk Tab */}
        <TabPanel tabId="market">
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ClientMarketInsights />
              <RiskInsights />
            </div>
          </div>
        </TabPanel>
      </AnalyticsTabs>
    </div>
  );
}
