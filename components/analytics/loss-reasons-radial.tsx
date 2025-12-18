"use client";

import * as React from "react";
import { Label, Pie, PieChart } from "recharts";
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
import { AlertTriangle } from "lucide-react";

const chartConfig = {
  visitors: {
    label: "Losses",
  },
  pricing: {
    label: "Pricing too high",
    color: "var(--chart-1)",
  },
  documents: {
    label: "Missing documents",
    color: "var(--chart-2)",
  },
  late: {
    label: "Late submission",
    color: "var(--chart-3)",
  },
  compliance: {
    label: "Non-compliance",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

export function LossReasonsPie() {
  // Mock data - in real app, this would come from API
  const chartData = [
    { reason: "pricing", losses: 12, fill: "var(--color-pricing)" },
    { reason: "documents", losses: 8, fill: "var(--color-documents)" },
    { reason: "late", losses: 5, fill: "var(--color-late)" },
    { reason: "compliance", losses: 3, fill: "var(--color-compliance)" },
  ];

  const totalLosses = React.useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.losses, 0);
  }, []);

  return (
    <Card className="flex flex-col shadow-none border-none">
      <CardHeader className="items-center pb-0">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Reasons for Loss Breakdown
        </CardTitle>
        <CardDescription>Total losses by reason</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[260px] w-full "
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="losses"
              nameKey="reason"
              innerRadius={60}
              strokeWidth={5}
              label={({ reason, losses, percent }) => {
                const reasonLabels: Record<string, string> = {
                  pricing: "Pricing too high",
                  documents: "Missing documents",
                  late: "Late submission",
                  compliance: "Non-compliance",
                };
                return `${reasonLabels[reason] || reason}: ${losses} (${(percent * 100).toFixed(0)}%)`;
              }}
              labelLine={true}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold"
                        >
                          {totalLosses.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          Total Losses
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

