"use client";

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TenderTabProps } from "../tender/types";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Percent,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Target,
} from "lucide-react";

export function ProfitabilitySummary({ tender }: TenderTabProps) {
  // Mock data - in real app, this would come from actual financial data
  const profitabilityData = useMemo(() => {
    const bidAmount = tender.value || 0;
    const expectedProfitMargin = 15; // Expected margin from bid
    const expectedProfit = bidAmount * (expectedProfitMargin / 100);
    const expectedCost = bidAmount - expectedProfit;

    // Final actuals (would come from expenses tracker and payment status)
    const finalRevenue = bidAmount * 0.70; // 70% received (some still pending)
    const finalCost = expectedCost * 1.08; // 8% cost overrun
    const finalProfit = finalRevenue - finalCost;
    const finalProfitMargin = finalRevenue > 0 ? (finalProfit / bidAmount) * 100 : 0;

    const marginDifference = finalProfitMargin - expectedProfitMargin;
    const variancePercentage = (expectedProfitMargin as number) !== 0 
      ? ((finalProfitMargin - expectedProfitMargin) / expectedProfitMargin) * 100 
      : 0;

    return {
      bidAmount,
      expectedProfitMargin,
      expectedProfit,
      expectedCost,
      finalRevenue,
      finalCost,
      finalProfit,
      finalProfitMargin,
      marginDifference,
      variancePercentage,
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

  const isSuccessful = profitabilityData.finalProfitMargin > 0;
  const meetsExpectations = profitabilityData.finalProfitMargin >= profitabilityData.expectedProfitMargin * 0.8; // Within 80% of expected

  return (
    <div className="space-y-6">
      {/* Final Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <DollarSign className="h-4 w-4" />
              Final Revenue
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold">{formatCurrency(profitabilityData.finalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total money received
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <TrendingDown className="h-4 w-4" />
              Final Cost
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-red-600">{formatCurrency(profitabilityData.finalCost)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total expenses
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <TrendingUp className="h-4 w-4" />
              Final Profit/Loss
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className={`text-2xl font-bold ${isSuccessful ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(profitabilityData.finalProfit)}
            </div>
            <Badge variant={isSuccessful ? "default" : "destructive"} className="mt-2">
              {isSuccessful ? "Profit" : "Loss"}
            </Badge>
          </CardContent>
        </Card>

          <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0 ">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <Percent className="h-4 w-4" />
              Final Profit Margin
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className={`text-2xl font-bold ${isSuccessful ? "text-green-600" : "text-red-600"}`}>
              {profitabilityData.finalProfitMargin.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Net margin percentage
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Success/Warning Alerts */}
      {!isSuccessful && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Loss Detected</AlertTitle>
          <AlertDescription>
            This tender resulted in a loss of {formatCurrency(Math.abs(profitabilityData.finalProfit))}. 
            Review cost management strategies for future tenders.
          </AlertDescription>
        </Alert>
      )}

      {isSuccessful && !meetsExpectations && (
        <Alert variant="default">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Below Expected Performance</AlertTitle>
          <AlertDescription>
            Final profit margin is {Math.abs(profitabilityData.variancePercentage).toFixed(1)}% 
            {profitabilityData.variancePercentage < 0 ? " below" : " above"} expected. 
            Analyze cost overruns to improve future projections.
          </AlertDescription>
        </Alert>
      )}

      {isSuccessful && meetsExpectations && (
        <Alert variant="default" className="bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800">Successful Completion</AlertTitle>
          <AlertDescription className="text-green-700">
            Final profit margin meets or exceeds expectations. Well done!
          </AlertDescription>
        </Alert>
      )}

      {/* Final Profitability Analysis */}
      <Card className="shadow-none border-none p-4 bg-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Final Profitability Analysis
          </CardTitle>
          <CardDescription>Closing financial report for the tender</CardDescription>
        </CardHeader>
        <CardContent className="p-0 space-y-6">
          {/* Revenue vs Cost */}
          <div>
            <h3 className="text-base font-semibold mb-4">Revenue vs Cost Breakdown</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Final Revenue</span>
                  <span className="text-sm font-bold">{formatCurrency(profitabilityData.finalRevenue)}</span>
                </div>
                <Progress
                  value={(profitabilityData.finalRevenue / profitabilityData.bidAmount) * 100}
                  className="h-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {((profitabilityData.finalRevenue / profitabilityData.bidAmount) * 100).toFixed(1)}% of bid amount
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Final Cost</span>
                  <span className="text-sm font-bold text-red-600">
                    {formatCurrency(profitabilityData.finalCost)}
                  </span>
                </div>
                <Progress
                  value={(profitabilityData.finalCost / profitabilityData.bidAmount) * 100}
                  className="h-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {((profitabilityData.finalCost / profitabilityData.bidAmount) * 100).toFixed(1)}% of bid amount
                </p>
              </div>
            </div>
          </div>

          {/* Profit Margin Comparison */}
          <div>
            <h3 className="text-base font-semibold mb-4">Profit Margin Comparison</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Expected Profit Margin</p>
                      <p className="text-xs text-muted-foreground">From bid submission</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">{profitabilityData.expectedProfitMargin.toFixed(1)}%</div>
                      <div className="text-xs text-muted-foreground">
                        {formatCurrency(profitabilityData.expectedProfit)}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Final Profit Margin</p>
                      <p className="text-xs text-muted-foreground">Actual result</p>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${isSuccessful ? "text-green-600" : "text-red-600"}`}>
                        {profitabilityData.finalProfitMargin.toFixed(1)}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatCurrency(profitabilityData.finalProfit)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Variance</p>
                    <p className="text-xs text-muted-foreground">Expected vs Final</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold flex items-center gap-1 ${profitabilityData.marginDifference >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {profitabilityData.marginDifference >= 0 ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      {profitabilityData.marginDifference > 0 ? "+" : ""}
                      {profitabilityData.marginDifference.toFixed(1)}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {profitabilityData.variancePercentage > 0 ? "+" : ""}
                      {profitabilityData.variancePercentage.toFixed(1)}% difference
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Metrics Summary */}
          <div>
            <h3 className="text-base font-semibold mb-4">Key Financial Metrics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="shadow-none border-none p-4 ">
                <CardHeader className="p-0">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
                    <Target className="h-4 w-4" />
                    Revenue Efficiency
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="text-xl font-bold">
                    {((profitabilityData.finalRevenue / profitabilityData.bidAmount) * 100).toFixed(1)}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    of bid amount received
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-none border-none p-4 ">
                <CardHeader className="p-0">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
                    <TrendingDown className="h-4 w-4" />
                    Cost Overrun
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className={`text-xl font-bold ${profitabilityData.finalCost > profitabilityData.expectedCost ? "text-red-600" : "text-green-600"}`}>
                    {profitabilityData.expectedCost > 0
                      ? (((profitabilityData.finalCost - profitabilityData.expectedCost) / profitabilityData.expectedCost) * 100).toFixed(1)
                      : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    vs planned cost
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-none border-none p-4 ">
                <CardHeader className="p-0">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
                    <Percent className="h-4 w-4" />
                    Margin Accuracy
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className={`text-xl font-bold ${meetsExpectations ? "text-green-600" : "text-orange-600"}`}>
                    {meetsExpectations ? "Within Target" : "Below Target"}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    vs expected margin
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

