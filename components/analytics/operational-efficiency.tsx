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
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Operational Efficiency
        </CardTitle>
        <CardDescription>
          Project delays, task completion, and execution metrics
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Avg. Project Delay</div>
            <div className="text-2xl font-bold">{averageProjectDelay} days</div>
            <Badge variant="secondary" className="mt-1 text-xs">
              {averageProjectDelay < 5 ? "Good" : "Needs attention"}
            </Badge>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Task Completion Rate</div>
            <div className="text-2xl font-bold text-green-600">{taskCompletionRate}%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3 w-3 text-green-600" />
              <span>vs 85% planned</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Activity Overrun Frequency</div>
            <div className="text-2xl font-bold text-yellow-600">{activityOverrunFrequency}%</div>
            <p className="text-xs text-muted-foreground">Tasks exceeding planned time/cost</p>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Execution Success Score</div>
            <div className="text-2xl font-bold text-green-600">{executionSuccessScore}%</div>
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

