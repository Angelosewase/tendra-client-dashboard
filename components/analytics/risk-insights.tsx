"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

export function RiskInsights() {
  // Mock data - in real app, this would come from API
  const tendersAtRisk = [
    { id: "TND-2024-045", name: "Medical Equipment Supply", risk: "High", reason: "Overdue & over budget", daysOverdue: 12 },
    { id: "TND-2024-038", name: "Road Construction", risk: "Medium", reason: "Low success chance", daysOverdue: 0 },
    { id: "TND-2024-052", name: "IT Infrastructure", risk: "High", reason: "Cash flow risk", daysOverdue: 5 },
  ];

  const highRiskCategories = [
    { category: "Large Construction", riskLevel: "High", failureRate: 65, avgOverrun: 18 },
    { category: "Complex IT Projects", riskLevel: "High", failureRate: 58, avgOverrun: 15 },
    { category: "Multi-year Contracts", riskLevel: "Medium", failureRate: 45, avgOverrun: 12 },
  ];

  const cashFlowRisk = {
    predictedProblems: 2,
    totalAtRisk: 125000,
    monthsAhead: 3,
  };

  const lossMakingTenders = [
    { id: "TND-2024-030", name: "Equipment Maintenance", projectedLoss: 15000, reason: "Underestimated costs" },
    { id: "TND-2024-025", name: "Consulting Services", projectedLoss: 8500, reason: "Scope creep" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Risk Insights
        </CardTitle>
        <CardDescription>
          Early warning system for at-risk tenders and financial issues
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Tenders At Risk */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold">Tenders At Risk</h4>
          <div className="space-y-2">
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
          </div>
        </div>

        {/* Cash Flow Risk */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Cash Flow Risk</h4>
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
        </div>

        {/* High-Risk Categories */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">High-Risk Categories</h4>
          <div className="space-y-2">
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
          </div>
        </div>

        {/* Loss-Making Tenders */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Loss-Making Tenders (Projected)</h4>
          <div className="space-y-2">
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
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

