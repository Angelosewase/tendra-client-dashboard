"use client";

import React from "react";
import { useAuth } from "@/hooks/use-auth";
import { AnalyticsTabs, TabPanel } from "@/components/analytics/analytics-tabs";
import { PerformanceScorecard } from "@/components/analytics/performance-scorecard";
import {
  OperationalEfficiency,
  ExpenseSpikes,
} from "@/components/analytics/operational-efficiency";
import {
  DocumentCompliance,
  FrequentMissingDocs,
  ErrorProneDocuments,
} from "@/components/analytics/document-compliance";
import { BidPreparationEfficiency } from "@/components/analytics/bid-preparation-efficiency";
import { LossReasonsPie } from "@/components/analytics/loss-reasons-radial";
import { WinRateByType } from "@/components/analytics/win-rate-by-type";
import { CommonBottlenecks } from "@/components/analytics/common-bottlenecks";
import {
  TopClientsByRevenue,
  BestPerformingCategories,
  WorstPerformingCategories,
  AvgTenderValueBySector,
} from "@/components/analytics/client-market-insights";
import {
  TendersAtRisk,
  CashFlowRisk,
  HighRiskCategories,
  LossMakingTenders,
} from "@/components/analytics/risk-insights";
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
      <AnalyticsTabs defaultTab="overview">
        <TabPanel tabId="overview">
          <div className="space-y-6">
            <PerformanceScorecard />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-3">
                <FinancialOverview />
              </div>

              <div className="lg:col-span-2">
                <TopCostDrivers />
              </div>

              <div className="lg:col-span-1">
                <TenderPerformanceQuickStats />
              </div>
            </div>
          </div>
        </TabPanel>

        <TabPanel tabId="tender">
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BidPreparationEfficiency />
              <WinRateByType />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <CommonBottlenecks />
              <LossReasonsPie />
            </div>
          </div>
        </TabPanel>

        <TabPanel tabId="operations">
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="">
                <OperationalEfficiency />
              </div>

              <div className="">
                <ExpenseSpikes />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <DocumentCompliance />
              </div>

              <div className="lg:col-span-1">
                <FrequentMissingDocs />
              </div>

              <div className="lg:col-span-1">
                <ErrorProneDocuments />
              </div>
            </div>
          </div>
        </TabPanel>

        <TabPanel tabId="market">
          <div className="flex justify-center">
            <div className="w-full max-w-5xl space-y-6">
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
