"use client";

import React from "react";
import { useAuth } from "@/hooks/use-auth";
import { AnalyticsTabs, TabPanel } from "@/components/analytics/analytics-tabs";
import { PerformanceScorecard } from "@/components/analytics/performance-scorecard";
import { OperationalEfficiency, ExpenseSpikes } from "@/components/analytics/operational-efficiency";
import { DocumentCompliance, FrequentMissingDocs, ErrorProneDocuments } from "@/components/analytics/document-compliance";
import { BidPreparationEfficiency } from "@/components/analytics/bid-preparation-efficiency";
import { LossReasonsPie } from "@/components/analytics/loss-reasons-radial";
import { WinRateByType } from "@/components/analytics/win-rate-by-type";
import { CommonBottlenecks } from "@/components/analytics/common-bottlenecks";
import { TopClientsByRevenue, BestPerformingCategories, WorstPerformingCategories, AvgTenderValueBySector } from "@/components/analytics/client-market-insights";
import { TendersAtRisk, CashFlowRisk, HighRiskCategories, LossMakingTenders } from "@/components/analytics/risk-insights";
import { FinancialOverview } from "@/components/analytics/financial-overview";
import { TopCostDrivers } from "@/components/analytics/top-cost-drivers";
import { TenderPerformanceQuickStats } from "@/components/analytics/tender-performance-quick-stats";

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
            {/* 3 columns, 2 rows layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Row 1, Columns 1-3: Financial Overview (merged component) */}
              <div className="lg:col-span-3">
                <FinancialOverview />
              </div>
              
              {/* Row 2, Columns 1-2: Top Cost Drivers */}
              <div className="lg:col-span-2">
                <TopCostDrivers />
              </div>
              
              {/* Row 2, Column 3: Tender Performance Quick Stats */}
              <div className="lg:col-span-1">
                <TenderPerformanceQuickStats />
              </div>
            </div>
          </div>
        </TabPanel>

        {/* Tender Performance Tab */}
        <TabPanel tabId="tender">
          <div className="space-y-6">
            {/* 3 columns, 2 rows layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Row 1, Column 1: Bid Preparation Efficiency */}
              <div className="lg:col-span-1">
                <BidPreparationEfficiency />
              </div>
              
              {/* Row 1, Columns 2-3: Win Rate by Type (vertical bar chart) */}
              <div className="lg:col-span-2">
                <WinRateByType />
              </div>
            </div>
            
            {/* Row 2: Common Bottlenecks and Loss Reasons side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <CommonBottlenecks />
              <LossReasonsPie />
            </div>
          </div>
        </TabPanel>

        {/* Operations Tab */}
        <TabPanel tabId="operations">
          <div className="space-y-6">
            {/* 3 columns, 2 rows layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Row 1, Column 1: Operational Efficiency Metrics */}
              <div className="lg:col-span-1">
                <OperationalEfficiency />
              </div>
              
              {/* Row 1, Columns 2-3: Expense Spikes */}
              <div className="lg:col-span-2">
                <ExpenseSpikes />
              </div>
              
              {/* Row 2, Column 1: Document Compliance Metrics */}
              <div className="lg:col-span-1">
                <DocumentCompliance />
              </div>
              
              {/* Row 2, Column 2: Frequent Missing Documents */}
              <div className="lg:col-span-1">
                <FrequentMissingDocs />
              </div>
              
              {/* Row 2, Column 3: Error-Prone Documents */}
              <div className="lg:col-span-1">
                <ErrorProneDocuments />
              </div>
            </div>
          </div>
        </TabPanel>

        {/* Market & Risk Tab */}
        <TabPanel tabId="market">
          <div className="flex justify-center">
            <div className="w-full max-w-5xl space-y-6">
              {/* Vertical layout - all components stacked */}
              <TopClientsByRevenue />
              <BestPerformingCategories />
              <WorstPerformingCategories />
              <AvgTenderValueBySector />
              <TendersAtRisk />
              <CashFlowRisk />
              <HighRiskCategories />
              <LossMakingTenders />
            </div>
          </div>
        </TabPanel>
      </AnalyticsTabs>
    </div>
  );
}
