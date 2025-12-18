"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { TrendingUp, TrendingDown, DollarSign, Percent, AlertTriangle, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const chartConfig = {
  margin: {
    label: "Profit Margin",
    color: "hsl(142, 76%, 36%)",
  },
  revenue: {
    label: "Revenue",
    color: "hsl(142, 76%, 36%)",
  },
  cost: {
    label: "Cost",
    color: "hsl(0, 84%, 60%)",
  },
} satisfies ChartConfig;

type TrendDataPoint = {
  month: string;
  margin: number;
  revenue: number;
  cost: number;
};

export function FinancialOverview() {
  const [timeRange, setTimeRange] = React.useState("6m");
  const [viewMode, setViewMode] = React.useState<"margin" | "revenue">("margin");

  // Mock data - in real app, this would come from API
  const averageBidAmount = 125000;
  const averageContractValueWon = 145000;
  const averageProfitMargin = 18.5;
  const budgetVariance = -3.2;

  // Static profit margin trend data with realistic step variations
  const profitMarginTrend: TrendDataPoint[] = [
    { month: "Jan", margin: 14.2, revenue: 118500, cost: 101673 },
    { month: "Feb", margin: 16.8, revenue: 132000, cost: 109824 },
    { month: "Mar", margin: 17.1, revenue: 138500, cost: 114806 },
    { month: "Apr", margin: 19.5, revenue: 145200, cost: 116886 },
    { month: "May", margin: 18.2, revenue: 142800, cost: 116810 },
    { month: "Jun", margin: 20.1, revenue: 151000, cost: 120649 },
    { month: "Jul", margin: 17.8, revenue: 139500, cost: 114669 },
    { month: "Aug", margin: 19.3, revenue: 148200, cost: 119502 },
    { month: "Sep", margin: 18.7, revenue: 144600, cost: 117560 },
    { month: "Oct", margin: 21.2, revenue: 156800, cost: 123558 },
    { month: "Nov", margin: 19.8, revenue: 152300, cost: 122145 },
    { month: "Dec", margin: 22.4, revenue: 162500, cost: 126100 },
  ];

  // Filter data based on time range
  const getFilteredData = () => {
    const ranges: Record<string, number> = {
      "3m": 3,
      "6m": 6,
      "12m": 12,
    };
    const months = ranges[timeRange] || 6;
    return profitMarginTrend.slice(-months);
  };

  const filteredData = getFilteredData();

  // Calculate stats from filtered data
  const avgMargin = filteredData.reduce((sum, item) => sum + item.margin, 0) / filteredData.length;
  const totalRevenue = filteredData.reduce((sum, item) => sum + item.revenue, 0);
  const totalCost = filteredData.reduce((sum, item) => sum + item.cost, 0);
  const netProfit = totalRevenue - totalCost;
  const avgRevenue = Math.round(totalRevenue / filteredData.length);
  const avgCost = Math.round(totalCost / filteredData.length);

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle>Financial Overview</CardTitle>
          <CardDescription>Revenue, profitability, and cost analysis</CardDescription>
        </div>
        <div className="flex items-center gap-3">
          {/* View mode buttons */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={viewMode === "margin" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("margin")}
              className="h-7 px-2 text-xs"
            >
              Margin
            </Button>
            <Button
              variant={viewMode === "revenue" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("revenue")}
              className="h-7 px-2 text-xs"
            >
              Revenue
            </Button>
          </div>
          {/* Time range buttons */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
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
      <CardContent>
        <div className="flex gap-4">
          {/* Stats Sidebar - 18% width, scrollable if needed */}
          <div className="w-[18%] flex flex-col gap-3 pr-4 border-r max-h-[350px] overflow-y-auto">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <DollarSign className="h-3 w-3" />
                <span>Avg. Bid Amount</span>
              </div>
              <div className="text-lg font-bold">
                ${(averageBidAmount / 1000).toFixed(0)}k
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3 text-green-600" />
                <span>Avg. Contract Value</span>
              </div>
              <div className="text-lg font-bold text-green-600">
                ${(averageContractValueWon / 1000).toFixed(0)}k
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Percent className="h-3 w-3" />
                <span>Avg. Profit Margin</span>
              </div>
              <div className="text-lg font-bold text-green-600">
                {averageProfitMargin.toFixed(1)}%
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3 text-green-600" />
                <span>2.1% improvement</span>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <AlertTriangle className="h-3 w-3" />
                <span>Budget Variance</span>
              </div>
              <div className={`text-lg font-bold ${budgetVariance >= 0 ? "text-green-600" : "text-red-600"}`}>
                {budgetVariance >= 0 ? "+" : ""}{budgetVariance}%
              </div>
              <Badge variant={budgetVariance >= 0 ? "default" : "destructive"} className="mt-1 text-xs">
                {budgetVariance >= 0 ? "Under budget" : "Over budget"}
              </Badge>
            </div>

            {viewMode === "revenue" && (
              <>
                <div className="space-y-1 pt-2 border-t">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <DollarSign className="h-3 w-3" />
                    <span>Total Revenue</span>
                  </div>
                  <div className="text-base font-bold text-green-600">
                    ${(totalRevenue / 1000).toFixed(1)}k
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <TrendingDown className="h-3 w-3 text-red-600" />
                    <span>Total Cost</span>
                  </div>
                  <div className="text-base font-bold text-red-600">
                    ${(totalCost / 1000).toFixed(1)}k
                  </div>
                </div>

                <div className="space-y-1 pt-2 border-t">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <DollarSign className="h-3 w-3" />
                    <span>Net Profit</span>
                  </div>
                  <div className={`text-base font-bold ${netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
                    ${(netProfit / 1000).toFixed(1)}k
                  </div>
                </div>

                <div className="space-y-1 pt-2 border-t">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Activity className="h-3 w-3" />
                    <span>Avg Revenue</span>
                  </div>
                  <div className="text-sm font-semibold text-green-600">
                    ${(avgRevenue / 1000).toFixed(1)}k
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Activity className="h-3 w-3" />
                    <span>Avg Cost</span>
                  </div>
                  <div className="text-sm font-semibold text-red-600">
                    ${(avgCost / 1000).toFixed(1)}k
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Chart - 82% width */}
          <div className="flex-1">
            <ChartContainer config={chartConfig} className="h-[350px] w-full">
              {viewMode === "margin" ? (
                <AreaChart data={filteredData}>
                  <defs>
                    <linearGradient id="fillMargin" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-margin)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--color-margin)" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => `${value}%`}
                        indicator="line"
                      />
                    }
                  />
                  <Area
                    dataKey="margin"
                    type="step"
                    fill="url(#fillMargin)"
                    stroke="var(--color-margin)"
                    strokeWidth={2}
                  />
                </AreaChart>
              ) : (
                <AreaChart data={filteredData}>
                  <defs>
                    <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="fillCost" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-cost)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--color-cost)" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => `$${value.toLocaleString()}`}
                        indicator="line"
                      />
                    }
                  />
                  <Area
                    dataKey="revenue"
                    type="step"
                    fill="url(#fillRevenue)"
                    stroke="var(--color-revenue)"
                    strokeWidth={2}
                  />
                  <Area
                    dataKey="cost"
                    type="step"
                    fill="url(#fillCost)"
                    stroke="var(--color-cost)"
                    strokeWidth={2}
                  />
                </AreaChart>
              )}
            </ChartContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

