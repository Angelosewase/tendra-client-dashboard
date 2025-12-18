"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, DollarSign, Percent, AlertTriangle } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from "recharts";

export function FinancialPerformance() {
  // Mock data - in real app, this would come from API
  const averageBidAmount = 125000;
  const averageContractValueWon = 145000;
  const averageProfitMargin = 18.5;
  const budgetVariance = -3.2;

  const profitMarginTrend = [
    { month: "Jan", margin: 15.2 },
    { month: "Feb", margin: 16.8 },
    { month: "Mar", margin: 17.5 },
    { month: "Apr", margin: 18.1 },
    { month: "May", margin: 18.5 },
    { month: "Jun", margin: 18.5 },
  ];

  const topCostDrivers = [
    { category: "Labor", amount: 45000, percentage: 35 },
    { category: "Materials", amount: 32000, percentage: 25 },
    { category: "Equipment", amount: 28000, percentage: 22 },
    { category: "Overhead", amount: 15000, percentage: 12 },
    { category: "Other", amount: 7000, percentage: 6 },
  ];

  const chartConfig = {
    margin: {
      label: "Profit Margin",
      color: "hsl(var(--chart-1))",
    },
    amount: {
      label: "Amount",
      color: "hsl(var(--chart-2))",
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Financial Performance
        </CardTitle>
        <CardDescription>
          Revenue, profitability, and cost analysis
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Avg. Bid Amount</div>
            <div className="text-2xl font-bold">${(averageBidAmount / 1000).toFixed(0)}k</div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Avg. Contract Value Won</div>
            <div className="text-2xl font-bold text-green-600">${(averageContractValueWon / 1000).toFixed(0)}k</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Avg. Profit Margin</div>
            <div className="text-2xl font-bold text-green-600">{averageProfitMargin}%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span>2.1% improvement</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Budget Variance</div>
            <div className={`text-2xl font-bold ${budgetVariance >= 0 ? "text-green-600" : "text-red-600"}`}>
              {budgetVariance >= 0 ? "+" : ""}{budgetVariance}%
            </div>
            <Badge variant={budgetVariance >= 0 ? "default" : "destructive"} className="mt-1">
              {budgetVariance >= 0 ? "Under budget" : "Over budget"}
            </Badge>
          </div>
        </div>

        {/* Profit Margin Trend */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Profit Margin Trend Over Time</h4>
          <ChartContainer config={chartConfig} className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={profitMarginTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="margin" stroke="var(--color-chart-1)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* Top Cost Drivers */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Top Cost Drivers</h4>
          <ChartContainer config={chartConfig} className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCostDrivers}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="amount" fill="var(--color-chart-2)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="space-y-2">
            {topCostDrivers.map((driver) => (
              <div key={driver.category} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{driver.category}</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium">${(driver.amount / 1000).toFixed(0)}k</span>
                  <span className="text-muted-foreground">({driver.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

