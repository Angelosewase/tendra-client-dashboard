"use client";

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TenderTabProps } from "../tender/types";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  DollarSign,
  Percent,
  Zap,
  BarChart3,
  Target,
} from "lucide-react";

export function FinancialHealthDashboard({ tender }: TenderTabProps) {
  // Mock data - in real app, this would come from props or state management
  const financialData = useMemo(() => {
    const bidAmount = tender.value || 0;
    const plannedCost = bidAmount * 0.85;
    const actualCost = plannedCost * 0.65; // 65% spent so far
    const totalBudget = plannedCost * 1.10; // Including contingency
    const budgetUsed = (actualCost / totalBudget) * 100;
    const burnRate = actualCost / 30; // Average per day (30 days elapsed)
    const currentProfit = bidAmount - actualCost;
    const currentProfitMargin = bidAmount > 0 ? (currentProfit / bidAmount) * 100 : 0;
    const expectedProfit = bidAmount - plannedCost;
    const expectedMargin = bidAmount > 0 ? (expectedProfit / bidAmount) * 100 : 0;
    const projectedFinalCost = (actualCost / 0.65) * 1.0; // Extrapolate
    const projectedProfit = bidAmount - projectedFinalCost;
    const projectedMargin = bidAmount > 0 ? (projectedProfit / bidAmount) * 100 : 0;
    const costVariance = ((actualCost - plannedCost) / plannedCost) * 100;
    const costVarianceTarget = 5;

    return {
      bidAmount,
      plannedCost,
      actualCost,
      totalBudget,
      budgetUsed,
      burnRate,
      currentProfit,
      currentProfitMargin,
      expectedProfit,
      expectedMargin,
      projectedFinalCost,
      projectedProfit,
      projectedMargin,
      costVariance,
      costVarianceTarget,
    };
  }, [tender.value]);

  const formatCurrency = (amount: number) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: tender.currency || "USD",
        maximumFractionDigits: 0,
      }).format(amount);
    } catch {
      return `${amount.toLocaleString()} ${tender.currency || "USD"}`;
    }
  };

  const getVarianceAlert = () => {
    if (financialData.costVariance > financialData.costVarianceTarget) {
      return {
        type: "destructive" as const,
        title: "Cost Overrun Alert",
        description: `Actual costs are ${financialData.costVariance.toFixed(1)}% above planned costs, exceeding the ${financialData.costVarianceTarget}% threshold.`,
      };
    } else if (financialData.costVariance < -financialData.costVarianceTarget) {
      return {
        type: "default" as const,
        title: "Cost Under Budget",
        description: `Actual costs are ${Math.abs(financialData.costVariance).toFixed(1)}% below planned costs.`,
      };
    }
    return null;
  };

  const varianceAlert = getVarianceAlert();

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <Zap className="h-4 w-4" />
              Burn Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold">{formatCurrency(financialData.burnRate)}</div>
            <p className="text-xs text-muted-foreground mt-1">Per day average</p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <Percent className="h-4 w-4" />
              Budget Used
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold">{financialData.budgetUsed.toFixed(1)}%</div>
            <Progress value={financialData.budgetUsed} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {formatCurrency(financialData.actualCost)} of {formatCurrency(financialData.totalBudget)}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <TrendingUp className="h-4 w-4" />
              Current Profit Margin
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className={`text-2xl font-bold ${financialData.currentProfitMargin >= 0 ? "text-green-600" : "text-red-600"}`}>
              {financialData.currentProfitMargin.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {formatCurrency(financialData.currentProfit)}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <Target className="h-4 w-4" />
              Projected Final Cost
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold">{formatCurrency(financialData.projectedFinalCost)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Based on current spending rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Variance Alerts */}
      {varianceAlert && (
        <Alert variant={varianceAlert.type}>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>{varianceAlert.title}</AlertTitle>
          <AlertDescription>{varianceAlert.description}</AlertDescription>
        </Alert>
      )}

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profitability Analysis */}
        <Card className="shadow-none border-none p-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Profitability Analysis
            </CardTitle>
            <CardDescription>Current vs Expected vs Projected</CardDescription>
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Current Profit Margin</p>
                  <p className="text-xs text-muted-foreground">Based on actual costs</p>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${financialData.currentProfitMargin >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {financialData.currentProfitMargin.toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatCurrency(financialData.currentProfit)}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <div>
                  <p className="text-sm font-medium">Expected Profit Margin</p>
                  <p className="text-xs text-muted-foreground">From bid submission</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{financialData.expectedMargin.toFixed(1)}%</div>
                  <div className="text-xs text-muted-foreground">
                    {formatCurrency(financialData.expectedProfit)}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <div>
                  <p className="text-sm font-medium">Projected Profit Margin</p>
                  <p className="text-xs text-muted-foreground">Forecasted final</p>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${financialData.projectedMargin >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {financialData.projectedMargin.toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatCurrency(financialData.projectedProfit)}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cost Analysis */}
        <Card className="shadow-none border-none p-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Cost Analysis
            </CardTitle>
            <CardDescription>Actual vs Planned costs</CardDescription>
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Actual Cost</p>
                  <p className="text-xs text-muted-foreground">Spent so far</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{formatCurrency(financialData.actualCost)}</div>
                  <div className="text-xs text-muted-foreground">
                    {financialData.budgetUsed.toFixed(1)}% of budget
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <div>
                  <p className="text-sm font-medium">Planned Cost</p>
                  <p className="text-xs text-muted-foreground">Budget plan</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{formatCurrency(financialData.plannedCost)}</div>
                  <div className="text-xs text-muted-foreground">
                    {(financialData.plannedCost / financialData.totalBudget * 100).toFixed(1)}% of budget
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <div>
                  <p className="text-sm font-medium">Cost Variance</p>
                  <p className="text-xs text-muted-foreground">Actual vs Planned</p>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold flex items-center gap-1 ${financialData.costVariance > 0 ? "text-red-600" : "text-green-600"}`}>
                    {financialData.costVariance > 0 ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    {Math.abs(financialData.costVariance).toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatCurrency(Math.abs(financialData.actualCost - financialData.plannedCost))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projected Profit/Loss */}
      <Card className="shadow-none border-none p-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Projected Profit/Loss
          </CardTitle>
          <CardDescription>Forecasted net result based on current spending</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Projected Revenue</p>
                <div className="text-2xl font-bold">{formatCurrency(financialData.bidAmount)}</div>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Projected Cost</p>
                <div className="text-2xl font-bold">{formatCurrency(financialData.projectedFinalCost)}</div>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Projected Profit/Loss</p>
                <div className={`text-2xl font-bold ${financialData.projectedProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {formatCurrency(financialData.projectedProfit)}
                </div>
                <Badge variant={financialData.projectedMargin >= 0 ? "default" : "destructive"}>
                  {financialData.projectedMargin >= 0 ? "Profit" : "Loss"}
                </Badge>
              </div>
            </div>
            {financialData.projectedMargin < 0 && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Projected Loss Alert</AlertTitle>
                <AlertDescription>
                  Based on current spending patterns, this tender is projected to result in a loss. 
                  Consider reviewing expenses and budget allocations.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

