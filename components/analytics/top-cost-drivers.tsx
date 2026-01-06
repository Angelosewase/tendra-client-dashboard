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
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";

const chartConfig = {
  amount: {
    label: "Amount",
    color: "var(--chart-2)",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

export function TopCostDrivers() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = React.useState<"3m" | "6m" | "12m">("6m");

  const topCostDrivers = useQuery(
    api.analytics.getTopCostDrivers,
    user?.id ? { userId: user.id, timeRange } : "skip"
  );

  if (!topCostDrivers) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="h-6 w-40 bg-muted rounded"></div>
          <div className="h-8 w-32 bg-muted rounded"></div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] bg-muted rounded"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full shadow-none border-none h-full">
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

