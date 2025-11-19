"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle2, AlertTriangle, TrendingUp, Activity } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

export function OperationalEfficiency() {
  // Mock data - in real app, this would come from API
  const averageProjectDelay = 4.5; // days
  const taskCompletionRate = 87;
  const activityOverrunFrequency = 12; // percentage
  const executionSuccessScore = 82;

  const expenseSpikes = [
    { month: "Jan", amount: 0 },
    { month: "Feb", amount: 0 },
    { month: "Mar", amount: 15000 },
    { month: "Apr", amount: 0 },
    { month: "May", amount: 8500 },
    { month: "Jun", amount: 0 },
  ];

  const chartConfig = {
    amount: {
      label: "Spike Amount",
      color: "hsl(var(--chart-3))",
    },
  };

  return (
    <Card>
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
            <Badge variant="secondary" className="mt-1">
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

        {/* Expense Spikes */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Expense Spikes</h4>
          <ChartContainer config={chartConfig} className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseSpikes}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="amount" fill="var(--color-chart-3)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <AlertTriangle className="h-3 w-3" />
            <span>Large expenses flagged for review</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

