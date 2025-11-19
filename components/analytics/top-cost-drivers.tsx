"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { DollarSign } from "lucide-react";

export function TopCostDrivers() {
  // Mock data - in real app, this would come from API
  const topCostDrivers = [
    { category: "Labor", amount: 45000, percentage: 35 },
    { category: "Materials", amount: 32000, percentage: 25 },
    { category: "Equipment", amount: 28000, percentage: 22 },
    { category: "Overhead", amount: 15000, percentage: 12 },
    { category: "Other", amount: 7000, percentage: 6 },
  ];

  const chartConfig = {
    amount: {
      label: "Amount",
      color: "hsl(var(--chart-2))",
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Top Cost Drivers
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ChartContainer config={chartConfig} className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topCostDrivers}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="amount" fill="var(--color-chart-2)" />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
        <div className="space-y-2">
          {topCostDrivers.map((driver) => (
            <div key={driver.category} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{driver.category}</span>
              <div className="flex items-center gap-2">
                <span className="font-medium">${(driver.amount / 1000).toFixed(0)}k</span>
                <span className="text-muted-foreground">({driver.percentage}%)</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

