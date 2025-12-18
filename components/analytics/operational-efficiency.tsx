"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle2, AlertTriangle, Activity } from "lucide-react";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";

const chartConfig = {
  amount: {
    label: "Spike Amount",
    color: "hsl(var(--chart-3))",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

type ExpenseSpikeDataPoint = {
  month: string;
  amount: number;
};

export function OperationalEfficiency() {
  const [timeRange, setTimeRange] = React.useState("6m");

  // Mock data - in real app, this would come from API
  const averageProjectDelay = 4.5; // days
  const taskCompletionRate = 87;
  const activityOverrunFrequency = 12; // percentage
  const executionSuccessScore = 82;

  const allExpenseSpikes: Record<string, ExpenseSpikeDataPoint[]> = {
    "3m": [
      { month: "Apr", amount: 0 },
      { month: "May", amount: 8500 },
      { month: "Jun", amount: 0 },
    ],
    "6m": [
      { month: "Jan", amount: 0 },
      { month: "Feb", amount: 0 },
      { month: "Mar", amount: 15000 },
      { month: "Apr", amount: 0 },
      { month: "May", amount: 8500 },
      { month: "Jun", amount: 0 },
    ],
    "12m": [
      { month: "Jul", amount: 0 },
      { month: "Aug", amount: 12000 },
      { month: "Sep", amount: 0 },
      { month: "Oct", amount: 0 },
      { month: "Nov", amount: 9500 },
      { month: "Dec", amount: 0 },
      { month: "Jan", amount: 0 },
      { month: "Feb", amount: 0 },
      { month: "Mar", amount: 15000 },
      { month: "Apr", amount: 0 },
      { month: "May", amount: 8500 },
      { month: "Jun", amount: 0 },
    ],
  };

  const expenseSpikes = allExpenseSpikes[timeRange as keyof typeof allExpenseSpikes] || allExpenseSpikes["6m"];

  return (
    <Card className="w-full shadow-none border-none h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Activity className="h-5 w-5 text-primary" />
          Operational Efficiency
        </CardTitle>
        <CardDescription className="text-xs mt-1">
          Project delays, task completion, and execution metrics
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2 p-3 rounded-lg bg-muted/30 border border-border/50">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Avg. Delay</div>
            </div>
            <div className="text-2xl font-bold tracking-tight">{averageProjectDelay}</div>
            <div className="flex items-center gap-2">
              <Badge variant={averageProjectDelay < 5 ? "default" : "secondary"} className="text-xs px-2 py-0.5">
                {averageProjectDelay < 5 ? "Good" : "Needs attention"}
              </Badge>
              <p className="text-xs text-muted-foreground">days</p>
            </div>
          </div>
          <div className="space-y-2 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Task Completion</div>
            </div>
            <div className="text-2xl font-bold tracking-tight text-green-600">{taskCompletionRate}%</div>
            <p className="text-xs text-muted-foreground">vs 85% planned</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2 p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Overrun Frequency</div>
            <div className="text-2xl font-bold tracking-tight text-yellow-600">{activityOverrunFrequency}%</div>
            <p className="text-xs text-muted-foreground">Tasks exceeding planned time/cost</p>
          </div>
          <div className="space-y-2 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Success Score</div>
            <div className="text-2xl font-bold tracking-tight text-green-600">{executionSuccessScore}%</div>
            <p className="text-xs text-muted-foreground">On-time & on-budget composite</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ExpenseSpikes() {
  const [timeRange, setTimeRange] = React.useState("6m");

  const allExpenseSpikes: Record<string, ExpenseSpikeDataPoint[]> = {
    "3m": [
      { month: "Apr", amount: 0 },
      { month: "May", amount: 8500 },
      { month: "Jun", amount: 0 },
    ],
    "6m": [
      { month: "Jan", amount: 0 },
      { month: "Feb", amount: 0 },
      { month: "Mar", amount: 15000 },
      { month: "Apr", amount: 0 },
      { month: "May", amount: 8500 },
      { month: "Jun", amount: 0 },
    ],
    "12m": [
      { month: "Jul", amount: 0 },
      { month: "Aug", amount: 12000 },
      { month: "Sep", amount: 0 },
      { month: "Oct", amount: 0 },
      { month: "Nov", amount: 9500 },
      { month: "Dec", amount: 0 },
      { month: "Jan", amount: 0 },
      { month: "Feb", amount: 0 },
      { month: "Mar", amount: 15000 },
      { month: "Apr", amount: 0 },
      { month: "May", amount: 8500 },
      { month: "Jun", amount: 0 },
    ],
  };

  const expenseSpikes = allExpenseSpikes[timeRange as keyof typeof allExpenseSpikes] || allExpenseSpikes["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Expense Spikes
          </CardTitle>
          <CardDescription>Large expenses flagged for review</CardDescription>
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
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <BarChart
            accessibilityLayer
            data={expenseSpikes}
            margin={{
              top: 20,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value: number) => value > 0 ? `$${(value / 1000).toFixed(0)}k` : "$0"}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="amount"
              fill="var(--color-amount)"
              radius={4}
            >
              <LabelList
                dataKey="amount"
                position="top"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => value > 0 ? `$${(value / 1000).toFixed(1)}k` : "$0"}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

