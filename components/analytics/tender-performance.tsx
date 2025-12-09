"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Target, FileText, AlertTriangle } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ['#22c55e', '#ef4444', '#f59e0b', '#3b82f6'];

export function TenderPerformance() {
  // Mock data - in real app, this would come from API
  const winRate = 65.5;
  const lossRate = 34.5;
  const totalBids = 47;
  const winsByValue = 1250000;
  const winsByCount = 31;

  const winRateByType = [
    { name: "Services", winRate: 72, count: 15 },
    { name: "Supplies", winRate: 68, count: 12 },
    { name: "Construction", winRate: 58, count: 8 },
    { name: "Consulting", winRate: 80, count: 5 },
  ];

  const lossReasons = [
    { name: "Pricing too high", value: 12, color: COLORS[0] },
    { name: "Missing documents", value: 8, color: COLORS[1] },
    { name: "Late submission", value: 5, color: COLORS[2] },
    { name: "Non-compliance", value: 3, color: COLORS[3] },
  ];

  const chartConfig = {
    winRate: {
      label: "Win Rate",
      color: "hsl(var(--chart-1))",
    },
    lossRate: {
      label: "Loss Rate",
      color: "hsl(var(--chart-2))",
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Tender Performance
        </CardTitle>
        <CardDescription>
          Win rates, bid activity, and performance by category
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Win Rate</div>
            <div className="text-2xl font-bold text-green-600">{winRate}%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span>5% than last month</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Loss Rate</div>
            <div className="text-2xl font-bold text-red-600">{lossRate}%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 text-red-600" />
              <span>3% than last month</span>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">Total Bids Submitted</div>
          <div className="text-2xl font-bold">{totalBids}</div>
          <p className="text-xs text-muted-foreground">This period</p>
        </div>

        {/* Wins by Value vs Count */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Wins by Value</div>
            <div className="text-xl font-bold">${(winsByValue / 1000000).toFixed(2)}M</div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Wins by Count</div>
            <div className="text-xl font-bold">{winsByCount}</div>
          </div>
        </div>

        {/* Win Rate by Tender Type */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Win Rate by Tender Type</h4>
          <ChartContainer config={chartConfig} className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={winRateByType}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="winRate" fill="var(--color-chart-1)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* Reasons for Loss Breakdown */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Reasons for Loss Breakdown</h4>
          <ChartContainer config={chartConfig} className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={lossReasons}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {lossReasons.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}

