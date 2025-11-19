"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2 } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

export function ClientMarketInsights() {
  // Mock data - in real app, this would come from API
  const topClientsByRevenue = [
    { name: "Ministry of Health", revenue: 450000, wins: 8, winRate: 75 },
    { name: "Ministry of Education", revenue: 320000, wins: 6, winRate: 67 },
    { name: "Rwanda Utilities", revenue: 280000, wins: 5, winRate: 83 },
    { name: "City of Kigali", revenue: 195000, wins: 4, winRate: 57 },
  ];

  const bestPerformingCategories = [
    { category: "Consulting", winRate: 80, avgValue: 125000 },
    { category: "Services", winRate: 72, avgValue: 95000 },
    { category: "Supplies", winRate: 68, avgValue: 75000 },
  ];

  const worstPerformingCategories = [
    { category: "Construction", winRate: 45, avgValue: 180000 },
    { category: "IT Services", winRate: 52, avgValue: 110000 },
  ];

  const avgTenderValueBySector = [
    { sector: "Healthcare", value: 145000 },
    { sector: "Education", value: 120000 },
    { sector: "Infrastructure", value: 280000 },
    { sector: "Technology", value: 95000 },
    { sector: "Agriculture", value: 75000 },
  ];

  const chartConfig = {
    revenue: {
      label: "Revenue",
      color: "hsl(var(--chart-1))",
    },
    winRate: {
      label: "Win Rate",
      color: "hsl(var(--chart-2))",
    },
    value: {
      label: "Value",
      color: "hsl(var(--chart-3))",
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Client & Market Insights
        </CardTitle>
        <CardDescription>
          Top clients, best/worst categories, and market analysis
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Top Clients by Revenue */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold">Top Clients by Revenue</h4>
          <div className="space-y-2">
            {topClientsByRevenue.map((client, index) => (
              <div key={client.name} className="flex items-center justify-between p-2 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="w-6 h-6 flex items-center justify-center">
                    {index + 1}
                  </Badge>
                  <div>
                    <div className="font-medium text-sm">{client.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {client.wins} wins ({client.winRate}% win rate)
                    </div>
                  </div>
                </div>
                <div className="text-sm font-bold">${(client.revenue / 1000).toFixed(0)}k</div>
              </div>
            ))}
          </div>
        </div>

        {/* Best Performing Categories */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Best Performing Categories</h4>
          <ChartContainer config={chartConfig} className="h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bestPerformingCategories}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="winRate" fill="var(--color-chart-1)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* Worst Performing Categories */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Worst Performing Categories</h4>
          <div className="space-y-2">
            {worstPerformingCategories.map((category) => (
              <div key={category.category} className="flex items-center justify-between p-2 border rounded-lg border-red-200">
                <div>
                  <div className="font-medium text-sm">{category.category}</div>
                  <div className="text-xs text-muted-foreground">
                    Avg value: ${(category.avgValue / 1000).toFixed(0)}k
                  </div>
                </div>
                <Badge variant="destructive">{category.winRate}% win rate</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Average Tender Value by Sector */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-sm font-semibold">Avg. Tender Value by Sector</h4>
          <ChartContainer config={chartConfig} className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={avgTenderValueBySector}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="sector" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="var(--color-chart-3)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}

