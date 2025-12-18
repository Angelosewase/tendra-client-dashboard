"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";

type RiskCategoryDataPoint = {
  category: string;
  riskLevel: string;
  failureRate: number;
  avgOverrun: number;
};

type LossTenderDataPoint = {
  id: string;
  name: string;
  projectedLoss: number;
  reason: string;
};

export function TendersAtRisk() {
  // Mock data - in real app, this would come from API
  const tendersAtRisk = [
    { id: "TND-2024-045", name: "Medical Equipment", risk: "High", reason: "Overdue & over budget", daysOverdue: 12 },
    { id: "TND-2024-038", name: "Road Construction", risk: "Medium", reason: "Low success chance", daysOverdue: 0 },
    { id: "TND-2024-052", name: "IT Infrastructure", risk: "High", reason: "Cash flow risk", daysOverdue: 5 },
  ];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="h-4 w-4" />
          Tenders At Risk
        </CardTitle>
        <CardDescription className="text-xs">Active risk alerts</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {tendersAtRisk.map((tender) => (
          <div key={tender.id} className="p-3 border rounded-lg border-red-200">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="font-medium text-sm">{tender.name}</div>
                <div className="text-xs text-muted-foreground">{tender.id}</div>
              </div>
              <Badge variant={tender.risk === "High" ? "destructive" : "secondary"}>
                {tender.risk}
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground">
              {tender.reason}
              {tender.daysOverdue > 0 && (
                <span className="text-red-600 ml-2">{tender.daysOverdue} days overdue</span>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function CashFlowRisk() {
  const cashFlowRisk = {
    predictedProblems: 2,
    totalAtRisk: 125000,
    monthsAhead: 3,
  };

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="h-4 w-4" />
          Cash Flow Risk
        </CardTitle>
        <CardDescription className="text-xs">Liquidity predictions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="p-3 border rounded-lg border-yellow-200 bg-yellow-50 dark:bg-yellow-950">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <span className="font-medium text-sm">Predicted Liquidity Problems</span>
          </div>
          <div className="space-y-1 text-sm">
            <div>{cashFlowRisk.predictedProblems} projects at risk</div>
            <div className="text-muted-foreground">
              ${(cashFlowRisk.totalAtRisk / 1000).toFixed(0)}k at risk in next {cashFlowRisk.monthsAhead} months
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function HighRiskCategories() {
  const [timeRange, setTimeRange] = React.useState("6m");

  const allCategories: Record<string, RiskCategoryDataPoint[]> = {
    "3m": [
      { category: "Large Construction", riskLevel: "High", failureRate: 65, avgOverrun: 18 },
      { category: "Complex IT Projects", riskLevel: "High", failureRate: 58, avgOverrun: 15 },
    ],
    "6m": [
      { category: "Large Construction", riskLevel: "High", failureRate: 65, avgOverrun: 18 },
      { category: "Complex IT Projects", riskLevel: "High", failureRate: 58, avgOverrun: 15 },
      { category: "Multi-year Contracts", riskLevel: "Medium", failureRate: 45, avgOverrun: 12 },
    ],
    "12m": [
      { category: "Large Construction", riskLevel: "High", failureRate: 65, avgOverrun: 18 },
      { category: "Complex IT Projects", riskLevel: "High", failureRate: 58, avgOverrun: 15 },
      { category: "Multi-year Contracts", riskLevel: "Medium", failureRate: 45, avgOverrun: 12 },
      { category: "Infrastructure", riskLevel: "High", failureRate: 52, avgOverrun: 16 },
    ],
  };

  const highRiskCategories = allCategories[timeRange as keyof typeof allCategories] || allCategories["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="pb-4">
        <div className="space-y-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4" />
              High-Risk Categories
            </CardTitle>
            <CardDescription className="text-xs">Failure rates</CardDescription>
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit">
            <Button
              variant={timeRange === "3m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("3m")}
              className="h-7 px-2 text-xs"
            >
              3M
            </Button>
            <Button
              variant={timeRange === "6m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("6m")}
              className="h-7 px-2 text-xs"
            >
              6M
            </Button>
            <Button
              variant={timeRange === "12m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("12m")}
              className="h-7 px-2 text-xs"
            >
              12M
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {highRiskCategories.map((category) => (
          <div key={category.category} className="flex items-center justify-between p-2 border rounded-lg">
            <div className="flex-1">
              <div className="font-medium text-sm">{category.category}</div>
              <div className="text-xs text-muted-foreground">
                {category.failureRate}% failure rate, {category.avgOverrun}% avg overrun
              </div>
            </div>
            <Badge variant={category.riskLevel === "High" ? "destructive" : "secondary"}>
              {category.riskLevel}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function LossMakingTenders() {
  const [timeRange, setTimeRange] = React.useState("6m");

  const allLossTenders: Record<string, LossTenderDataPoint[]> = {
    "3m": [
      { id: "TND-2024-030", name: "Equipment Maintenance", projectedLoss: 15000, reason: "Underestimated costs" },
      { id: "TND-2024-025", name: "Consulting Services", projectedLoss: 8500, reason: "Scope creep" },
    ],
    "6m": [
      { id: "TND-2024-030", name: "Equipment Maintenance", projectedLoss: 15000, reason: "Underestimated costs" },
      { id: "TND-2024-025", name: "Consulting Services", projectedLoss: 8500, reason: "Scope creep" },
      { id: "TND-2024-018", name: "Software License", projectedLoss: 5200, reason: "Price increase" },
    ],
    "12m": [
      { id: "TND-2024-030", name: "Equipment Maintenance", projectedLoss: 15000, reason: "Underestimated costs" },
      { id: "TND-2024-025", name: "Consulting Services", projectedLoss: 8500, reason: "Scope creep" },
      { id: "TND-2024-018", name: "Software License", projectedLoss: 5200, reason: "Price increase" },
      { id: "TND-2024-012", name: "Training Program", projectedLoss: 3200, reason: "Low attendance" },
    ],
  };

  const lossMakingTenders = allLossTenders[timeRange as keyof typeof allLossTenders] || allLossTenders["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="pb-4">
        <div className="space-y-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-4 w-4" />
              Loss-Making Tenders
            </CardTitle>
            <CardDescription className="text-xs">Projected losses</CardDescription>
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit">
            <Button
              variant={timeRange === "3m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("3m")}
              className="h-7 px-2 text-xs"
            >
              3M
            </Button>
            <Button
              variant={timeRange === "6m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("6m")}
              className="h-7 px-2 text-xs"
            >
              6M
            </Button>
            <Button
              variant={timeRange === "12m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange("12m")}
              className="h-7 px-2 text-xs"
            >
              12M
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {lossMakingTenders.map((tender) => (
          <div key={tender.id} className="p-3 border rounded-lg border-red-200">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="font-medium text-sm">{tender.name}</div>
                <div className="text-xs text-muted-foreground">{tender.id}</div>
              </div>
              <div className="text-sm font-bold text-red-600">
                -${(tender.projectedLoss / 1000).toFixed(1)}k
              </div>
            </div>
            <div className="text-xs text-muted-foreground">{tender.reason}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

