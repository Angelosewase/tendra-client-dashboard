"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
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
import { Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

const chartConfig = {
  frequency: {
    label: "Frequency",
    color: "hsl(var(--chart-5))",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

type BottleneckDataPoint = {
  name: string;
  frequency: number;
  avgDelay: number;
};

export function CommonBottlenecks() {
  const [timeRange, setTimeRange] = React.useState("6m");

  // Mock data - in real app, this would come from API
  const allBottlenecks: Record<string, BottleneckDataPoint[]> = {
    "3m": [
      { name: "Budget Creation", frequency: 15, avgDelay: 2.5 },
      { name: "Missing Info", frequency: 12, avgDelay: 3.0 },
      { name: "Document Drafting", frequency: 10, avgDelay: 1.8 },
    ],
    "6m": [
      { name: "Budget Creation", frequency: 15, avgDelay: 2.5 },
      { name: "Missing Info", frequency: 12, avgDelay: 3.0 },
      { name: "Document Drafting", frequency: 10, avgDelay: 1.8 },
      { name: "Review Process", frequency: 8, avgDelay: 2.2 },
    ],
    "12m": [
      { name: "Budget Creation", frequency: 15, avgDelay: 2.5 },
      { name: "Missing Info", frequency: 12, avgDelay: 3.0 },
      { name: "Document Drafting", frequency: 10, avgDelay: 1.8 },
      { name: "Review Process", frequency: 8, avgDelay: 2.2 },
    ],
  };

  const commonBottlenecks = allBottlenecks[timeRange as keyof typeof allBottlenecks] || allBottlenecks["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Common Bottlenecks
          </CardTitle>
          <CardDescription>
            Process blockers and delays
          </CardDescription>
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
            data={commonBottlenecks}
            layout="vertical"
            margin={{
              right: 16,
            }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="name"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              hide
            />
            <XAxis dataKey="frequency" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="frequency"
              layout="vertical"
              fill="var(--color-frequency)"
              radius={4}
            >
              <LabelList
                dataKey="name"
                position="insideLeft"
                offset={8}
                className="fill-[var(--color-label)]"
                fontSize={12}
              />
              <LabelList
                dataKey="frequency"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => `${value}x`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

