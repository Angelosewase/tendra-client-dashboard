"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";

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
  const { user } = useAuth();
  const tendersAtRisk = useQuery(
    api.analytics.getTendersAtRisk,
    user?.id ? { userId: user.id } : "skip"
  );

  if (!tendersAtRisk) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse">
        <CardHeader>
          <div className="h-6 w-40 bg-muted rounded"></div>
          <div className="h-4 w-32 bg-muted rounded mt-2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-muted rounded-lg"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const riskData = tendersAtRisk.length > 0 ? tendersAtRisk : [];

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
        {riskData.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">No tenders at risk</p>
        ) : (
          riskData.map((tender) => (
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
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function CashFlowRisk() {
  const { user } = useAuth();
  const cashFlowRisk = useQuery(
    api.analytics.getCashFlowRisk,
    user?.id ? { userId: user.id } : "skip"
  );

  if (!cashFlowRisk) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse">
        <CardHeader>
          <div className="h-6 w-40 bg-muted rounded"></div>
          <div className="h-4 w-32 bg-muted rounded mt-2"></div>
        </CardHeader>
        <CardContent>
          <div className="h-24 bg-muted rounded-lg"></div>
        </CardContent>
      </Card>
    );
  }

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
  const { user } = useAuth();
  const [timeRange, setTimeRange] = React.useState<"3m" | "6m" | "12m">("6m");

  const highRiskCategories = useQuery(
    api.analytics.getHighRiskCategories,
    user?.id ? { userId: user.id, timeRange } : "skip"
  );

  if (!highRiskCategories) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse">
        <CardHeader className="pb-4">
          <div className="h-6 w-40 bg-muted rounded"></div>
          <div className="h-8 w-32 bg-muted rounded mt-2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded-lg"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const categoriesData = highRiskCategories.length > 0 ? highRiskCategories : [];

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
        {categoriesData.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">No high-risk categories</p>
        ) : (
          categoriesData.map((category) => (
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
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function LossMakingTenders() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = React.useState<"3m" | "6m" | "12m">("6m");

  const lossMakingTenders = useQuery(
    api.analytics.getLossMakingTenders,
    user?.id ? { userId: user.id, timeRange } : "skip"
  );

  if (!lossMakingTenders) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse">
        <CardHeader className="pb-4">
          <div className="h-6 w-40 bg-muted rounded"></div>
          <div className="h-8 w-32 bg-muted rounded mt-2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-muted rounded-lg"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const tendersData = lossMakingTenders.length > 0 ? lossMakingTenders : [];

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
        {tendersData.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">No loss-making tenders</p>
        ) : (
          tendersData.map((tender) => (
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
          ))
        )}
      </CardContent>
    </Card>
  );
}

