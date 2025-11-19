"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Target, CheckCircle2, AlertTriangle, Zap } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

export function BidPreparationEfficiency() {
  // Mock data - in real app, this would come from API
  const averageBidPrepTime = 12; // days
  const timeLostByPoorPlanning = 3.5; // days
  const bidCompletionRate = 78; // percentage

  const commonBottlenecks = [
    { name: "Budget Creation", frequency: 15, avgDelay: 2.5 },
    { name: "Missing Info", frequency: 12, avgDelay: 3.0 },
    { name: "Document Drafting", frequency: 10, avgDelay: 1.8 },
    { name: "Review Process", frequency: 8, avgDelay: 2.2 },
  ];

  const chartConfig = {
    frequency: {
      label: "Frequency",
      color: "hsl(var(--chart-5))",
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Bid Preparation Efficiency
        </CardTitle>
        <CardDescription>
          Time management and process bottlenecks in bid preparation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Avg. Prep Time</div>
            <div className="text-2xl font-bold">{averageBidPrepTime} days</div>
            <p className="text-xs text-muted-foreground">From registration to submission</p>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Time Lost by Poor Planning</div>
            <div className="text-2xl font-bold text-red-600">{timeLostByPoorPlanning} days</div>
            <Badge variant="destructive" className="mt-1 text-xs">
              Needs improvement
            </Badge>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">Bid Completion Rate</div>
          <div className="text-2xl font-bold text-green-600">{bidCompletionRate}%</div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <CheckCircle2 className="h-3 w-3 text-green-600" />
            <span>Finished and ready before deadline</span>
          </div>
        </div>

        {/* Common Bottlenecks */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Common Bottlenecks</h4>
          <ChartContainer config={chartConfig} className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={commonBottlenecks}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="frequency" fill="var(--color-chart-5)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="space-y-2">
            {commonBottlenecks.map((bottleneck) => (
              <div key={bottleneck.name} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{bottleneck.name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{bottleneck.frequency}x</span>
                  <span className="text-muted-foreground">({bottleneck.avgDelay}d avg delay)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

