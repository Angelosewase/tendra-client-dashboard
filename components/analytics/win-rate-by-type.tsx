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
import { Target } from "lucide-react";
import { Button } from "@/components/ui/button";

const chartConfig = {
  winRate: {
    label: "Win Rate",
    color: "hsl(var(--chart-1))",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

export function WinRateByType() {
  const [timeRange, setTimeRange] = React.useState("6m");

  // Mock data - in real app, this would come from API
  const allWinRateData = {
    "3m": [
      { category: "Services", winRate: 72, count: 15 },
      { category: "Supplies", winRate: 68, count: 12 },
      { category: "Construction", winRate: 58, count: 8 },
    ],
    "6m": [
      { category: "Services", winRate: 72, count: 15 },
      { category: "Supplies", winRate: 68, count: 12 },
      { category: "Construction", winRate: 58, count: 8 },
      { category: "Consulting", winRate: 80, count: 5 },
    ],
    "12m": [
      { category: "Services", winRate: 72, count: 15 },
      { category: "Supplies", winRate: 68, count: 12 },
      { category: "Construction", winRate: 58, count: 8 },
      { category: "Consulting", winRate: 80, count: 5 },
    ],
  };

  const winRateByType = allWinRateData[timeRange as keyof typeof allWinRateData] || allWinRateData["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Win Rate by Tender Type
          </CardTitle>
          <CardDescription>Performance by category</CardDescription>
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
            data={winRateByType}
            margin={{
              right: 16,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `${value}%`}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="winRate"
              fill="var(--color-winRate)"
              radius={4}
            >
              <LabelList
                dataKey="winRate"
                position="top"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => `${value}%`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

