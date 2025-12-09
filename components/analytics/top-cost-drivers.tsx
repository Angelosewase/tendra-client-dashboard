"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";

const chartConfig = {
  amount: {
    label: "Amount",
    color: "hsl(var(--chart-2))",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

export function TopCostDrivers() {
  const [timeRange, setTimeRange] = React.useState("6m");

  // Mock data - in real app, this would come from API
  const allCostDrivers = {
    "3m": [
      { category: "Labor", amount: 45000, percentage: 35 },
      { category: "Materials", amount: 32000, percentage: 25 },
      { category: "Equipment", amount: 28000, percentage: 22 },
    ],
    "6m": [
      { category: "Labor", amount: 45000, percentage: 35 },
      { category: "Materials", amount: 32000, percentage: 25 },
      { category: "Equipment", amount: 28000, percentage: 22 },
      { category: "Overhead", amount: 15000, percentage: 12 },
      { category: "Other", amount: 7000, percentage: 6 },
    ],
    "12m": [
      { category: "Labor", amount: 45000, percentage: 35 },
      { category: "Materials", amount: 32000, percentage: 25 },
      { category: "Equipment", amount: 28000, percentage: 22 },
      { category: "Overhead", amount: 15000, percentage: 12 },
      { category: "Other", amount: 7000, percentage: 6 },
    ],
  };

  const topCostDrivers = allCostDrivers[timeRange as keyof typeof allCostDrivers] || allCostDrivers["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Top Cost Drivers
          </CardTitle>
          <CardDescription>Categories with highest spend</CardDescription>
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
            data={topCostDrivers}
            layout="vertical"
            margin={{
              right: 16,
            }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="category"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              hide
            />
            <XAxis dataKey="amount" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="amount"
              layout="vertical"
              fill="var(--color-amount)"
              radius={4}
            >
              <LabelList
                dataKey="category"
                position="insideLeft"
                offset={8}
                className="fill-[var(--color-label)]"
                fontSize={12}
              />
              <LabelList
                dataKey="amount"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => `$${(value / 1000).toFixed(0)}k`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

