"use client";

import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TenderTabProps } from "../tender/types";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  PieChart,
  BarChart3,
  Loader2,
} from "lucide-react";
import { formatCurrency } from "./utils";

interface FinancialHealthDashboardProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
  isFinalSummary?: boolean;
}

export function FinancialHealthDashboard({
  tender,
  tenderId,
  isFinalSummary = false,
}: FinancialHealthDashboardProps) {
  // Convex query for financial summary
  const financialSummary = useQuery(
    api.financials.getFinancialSummary,
    tenderId ? { tenderId } : "skip"
  );

  const currency = tender.currency || "USD";

  // Calculate derived metrics
  const metrics = useMemo(() => {
    if (!financialSummary) {
      return {
        bidAmount: tender.value || 0,
        totalPlannedCost: (tender.value || 0) * 0.85,
        contingencyReserve: (tender.value || 0) * 0.10,
        totalExpenses: 0,
        approvedExpenses: 0,
        pendingExpenses: 0,
        totalPaymentsExpected: 0,
        totalPaymentsReceived: 0,
        outstandingPayments: 0,
        totalInflow: 0,
        totalOutflow: 0,
        netCashFlow: 0,
        currentBalance: 0,
        burnRate: 0,
        budgetUsedPercentage: 0,
        currentProfitMargin: 0,
      };
    }
    return financialSummary;
  }, [financialSummary, tender.value]);

  // Calculate additional derived values
  const totalBudget = metrics.totalPlannedCost + metrics.contingencyReserve;
  const budgetRemaining = totalBudget - metrics.totalExpenses;
  const expectedProfit = metrics.bidAmount - metrics.totalPlannedCost;
  const actualProfit = metrics.totalPaymentsReceived - metrics.totalExpenses;
  const projectedProfit = metrics.bidAmount - metrics.totalExpenses;

  // Determine health status
  const getHealthStatus = () => {
    if (metrics.budgetUsedPercentage > 100) return "critical";
    if (metrics.budgetUsedPercentage > 90) return "warning";
    if (metrics.currentProfitMargin < 0) return "critical";
    if (metrics.currentProfitMargin < 5) return "warning";
    return "healthy";
  };

  const healthStatus = getHealthStatus();

  // Loading state
  if (tenderId && financialSummary === undefined) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Render Final Summary view
  if (isFinalSummary) {
    return (
      <div className="space-y-6">
        {/* Final Summary Header */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="shadow-none border-none p-4 border-l-4 border-l-green-500">
            <CardHeader className="p-0">
              <CardTitle className="text-sm font-medium text-muted-foreground -mb-5">
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(metrics.totalPaymentsReceived, currency)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                of {formatCurrency(metrics.bidAmount, currency)} expected
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-none border-none p-4 border-l-4 border-l-red-500">
            <CardHeader className="p-0">
              <CardTitle className="text-sm font-medium text-muted-foreground -mb-5">
                Total Costs
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(metrics.totalExpenses, currency)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                of {formatCurrency(totalBudget, currency)} budgeted
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-none border-none p-4 border-l-4 border-l-blue-500">
            <CardHeader className="p-0">
              <CardTitle className="text-sm font-medium text-muted-foreground -mb-5">
                Net Profit
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className={`text-2xl font-bold ${actualProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
                {formatCurrency(actualProfit, currency)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {metrics.bidAmount > 0 ? ((actualProfit / metrics.bidAmount) * 100).toFixed(1) : 0}% margin
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Success/Warning Alert */}
        {actualProfit >= 0 ? (
          <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-700 dark:text-green-400">Project Profitable</AlertTitle>
            <AlertDescription className="text-green-600 dark:text-green-300">
              This project has generated a net profit of {formatCurrency(actualProfit, currency)} 
              with a profit margin of {metrics.bidAmount > 0 ? ((actualProfit / metrics.bidAmount) * 100).toFixed(1) : 0}%.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Project Loss</AlertTitle>
            <AlertDescription>
              This project has incurred a loss of {formatCurrency(Math.abs(actualProfit), currency)}. 
              Costs exceeded revenue.
            </AlertDescription>
          </Alert>
        )}

        {/* Profitability Analysis */}
        <Card className="shadow-none border-none p-0 bg-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Final Profitability Analysis
            </CardTitle>
            <CardDescription>Complete breakdown of project financials</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Contract Value (Bid Amount)</span>
                <span className="font-medium">{formatCurrency(metrics.bidAmount, currency)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Payments Received</span>
                <span className="font-medium text-green-600">{formatCurrency(metrics.totalPaymentsReceived, currency)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Outstanding Payments</span>
                <span className="font-medium text-orange-600">{formatCurrency(metrics.outstandingPayments, currency)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Planned Budget</span>
                <span className="font-medium">{formatCurrency(totalBudget, currency)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Actual Expenses</span>
                <span className="font-medium text-red-600">{formatCurrency(metrics.totalExpenses, currency)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">Budget Variance</span>
                <span className={`font-medium ${budgetRemaining >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {budgetRemaining >= 0 ? "Under budget by " : "Over budget by "}
                  {formatCurrency(Math.abs(budgetRemaining), currency)}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-t-2 font-bold">
                <span>Net Profit/Loss</span>
                <span className={actualProfit >= 0 ? "text-green-600" : "text-red-600"}>
                  {formatCurrency(actualProfit, currency)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <Card className="shadow-none border-none p-0 bg-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Key Financial Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <div className="text-2xl font-bold">
                  {metrics.bidAmount > 0 ? ((actualProfit / metrics.bidAmount) * 100).toFixed(1) : 0}%
                </div>
                <div className="text-xs text-muted-foreground">Profit Margin</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <div className="text-2xl font-bold">{metrics.budgetUsedPercentage.toFixed(1)}%</div>
                <div className="text-xs text-muted-foreground">Budget Used</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <div className="text-2xl font-bold">
                  {metrics.totalPaymentsExpected > 0 
                    ? ((metrics.totalPaymentsReceived / metrics.totalPaymentsExpected) * 100).toFixed(1) 
                    : 0}%
                </div>
                <div className="text-xs text-muted-foreground">Payment Collection</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <div className="text-2xl font-bold">
                  {totalBudget > 0 ? ((metrics.totalExpenses / totalBudget) * 100).toFixed(1) : 0}%
                </div>
                <div className="text-xs text-muted-foreground">Cost Efficiency</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Render Real-time Health Dashboard view
  return (
    <div className="space-y-6">
      {/* Health Status Alert */}
      {healthStatus === "critical" && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Critical Financial Alert</AlertTitle>
          <AlertDescription>
            {metrics.budgetUsedPercentage > 100
              ? `Budget overrun! Expenses exceed budget by ${formatCurrency(Math.abs(budgetRemaining), currency)}.`
              : `Negative profit margin detected. Current margin: ${metrics.currentProfitMargin.toFixed(1)}%`}
          </AlertDescription>
        </Alert>
      )}

      {healthStatus === "warning" && (
        <Alert className="border-orange-500 bg-orange-50 dark:bg-orange-950">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertTitle className="text-orange-700 dark:text-orange-400">Financial Warning</AlertTitle>
          <AlertDescription className="text-orange-600 dark:text-orange-300">
            {metrics.budgetUsedPercentage > 90
              ? `Budget usage is at ${metrics.budgetUsedPercentage.toFixed(1)}%. Consider reviewing expenses.`
              : `Profit margin is low at ${metrics.currentProfitMargin.toFixed(1)}%.`}
          </AlertDescription>
        </Alert>
      )}

      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <DollarSign className="h-4 w-4" />
              Budget Status
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold">
              {formatCurrency(budgetRemaining, currency)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {budgetRemaining >= 0 ? "remaining" : "over budget"}
            </p>
            <Progress
              value={Math.min(metrics.budgetUsedPercentage, 100)}
              className={`mt-2 h-2 ${metrics.budgetUsedPercentage > 100 ? "[&>div]:bg-red-500" : ""}`}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.budgetUsedPercentage.toFixed(1)}% used
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              {projectedProfit >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
              Projected Profit
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className={`text-2xl font-bold ${projectedProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(projectedProfit, currency)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.bidAmount > 0 ? ((projectedProfit / metrics.bidAmount) * 100).toFixed(1) : 0}% margin
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <BarChart3 className="h-4 w-4" />
              Cash Position
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className={`text-2xl font-bold ${metrics.netCashFlow >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(metrics.netCashFlow, currency)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">net cash flow</p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <PieChart className="h-4 w-4" />
              Burn Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold">
              {formatCurrency(metrics.burnRate, currency)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">per day (30-day avg)</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0 mb-4">
            <CardTitle className="text-base">Budget Overview</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Budget</span>
              <span className="font-medium">{formatCurrency(totalBudget, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Approved Expenses</span>
              <span className="font-medium">{formatCurrency(metrics.approvedExpenses, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pending Expenses</span>
              <span className="font-medium text-orange-600">{formatCurrency(metrics.pendingExpenses, currency)}</span>
            </div>
            <div className="flex justify-between border-t pt-2">
              <span className="font-medium">Remaining</span>
              <span className={`font-bold ${budgetRemaining >= 0 ? "text-green-600" : "text-red-600"}`}>
                {formatCurrency(budgetRemaining, currency)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0 mb-4">
            <CardTitle className="text-base">Payment Overview</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Expected Payments</span>
              <span className="font-medium">{formatCurrency(metrics.totalPaymentsExpected, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Received</span>
              <span className="font-medium text-green-600">{formatCurrency(metrics.totalPaymentsReceived, currency)}</span>
            </div>
            <div className="flex justify-between border-t pt-2">
              <span className="font-medium">Outstanding</span>
              <span className="font-bold text-orange-600">{formatCurrency(metrics.outstandingPayments, currency)}</span>
            </div>
            <Progress
              value={metrics.totalPaymentsExpected > 0 ? (metrics.totalPaymentsReceived / metrics.totalPaymentsExpected) * 100 : 0}
              className="h-2"
            />
            <p className="text-xs text-muted-foreground">
              {metrics.totalPaymentsExpected > 0 
                ? ((metrics.totalPaymentsReceived / metrics.totalPaymentsExpected) * 100).toFixed(1)
                : 0}% collected
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Health Indicators */}
      <Card className="shadow-none border-none p-4">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-base flex items-center gap-2">
            {healthStatus === "healthy" && <CheckCircle2 className="h-5 w-5 text-green-600" />}
            {healthStatus === "warning" && <AlertTriangle className="h-5 w-5 text-orange-600" />}
            {healthStatus === "critical" && <AlertTriangle className="h-5 w-5 text-red-600" />}
            Financial Health Indicators
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <Badge
                variant={metrics.budgetUsedPercentage <= 80 ? "default" : metrics.budgetUsedPercentage <= 100 ? "secondary" : "destructive"}
                className="mb-2"
              >
                {metrics.budgetUsedPercentage <= 80 ? "Good" : metrics.budgetUsedPercentage <= 100 ? "Caution" : "Critical"}
              </Badge>
              <div className="text-lg font-bold">{metrics.budgetUsedPercentage.toFixed(0)}%</div>
              <div className="text-xs text-muted-foreground">Budget Usage</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <Badge
                variant={metrics.currentProfitMargin >= 10 ? "default" : metrics.currentProfitMargin >= 0 ? "secondary" : "destructive"}
                className="mb-2"
              >
                {metrics.currentProfitMargin >= 10 ? "Healthy" : metrics.currentProfitMargin >= 0 ? "Low" : "Loss"}
              </Badge>
              <div className="text-lg font-bold">{metrics.currentProfitMargin.toFixed(1)}%</div>
              <div className="text-xs text-muted-foreground">Profit Margin</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <Badge
                variant={metrics.netCashFlow > 0 ? "default" : "destructive"}
                className="mb-2"
              >
                {metrics.netCashFlow > 0 ? "Positive" : "Negative"}
              </Badge>
              <div className="text-lg font-bold">{formatCurrency(metrics.netCashFlow, currency)}</div>
              <div className="text-xs text-muted-foreground">Net Cash Flow</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <Badge
                variant={metrics.outstandingPayments === 0 ? "default" : "secondary"}
                className="mb-2"
              >
                {metrics.outstandingPayments === 0 ? "Collected" : "Pending"}
              </Badge>
              <div className="text-lg font-bold">{formatCurrency(metrics.outstandingPayments, currency)}</div>
              <div className="text-xs text-muted-foreground">Outstanding</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
