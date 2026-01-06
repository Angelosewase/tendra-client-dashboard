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
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";

const chartConfig = {
  winRate: {
    label: "Win Rate",
    color: "var(--chart-1)",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig;

export function WinRateByType() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = React.useState<"3m" | "6m" | "12m">("6m");

  const winRateByType = useQuery(
    api.analytics.getWinRateByType,
    user?.id ? { userId: user.id, timeRange } : "skip"
  );

  if (!winRateByType) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="h-6 w-48 bg-muted rounded"></div>
          <div className="h-8 w-32 bg-muted rounded"></div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] bg-muted rounded"></div>
        </CardContent>
      </Card>
    );
  }

  const chartData = winRateByType.length > 0 ? winRateByType : [];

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
            data={chartData}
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

