"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";

type ClientDataPoint = {
  name: string;
  revenue: number;
  wins: number;
  winRate: number;
};

type CategoryDataPoint = {
  category: string;
  winRate: number;
  avgValue: number;
};

type SectorDataPoint = {
  sector: string;
  value: number;
};

export function TopClientsByRevenue() {
  const [timeRange, setTimeRange] = React.useState("6m");

  const allClients: Record<string, ClientDataPoint[]> = {
    "3m": [
      { name: "Ministry of Health", revenue: 280000, wins: 5, winRate: 75 },
      { name: "Rwanda Utilities", revenue: 195000, wins: 4, winRate: 83 },
      { name: "City of Kigali", revenue: 145000, wins: 3, winRate: 57 },
    ],
    "6m": [
      { name: "Ministry of Health", revenue: 450000, wins: 8, winRate: 75 },
      { name: "Ministry of Education", revenue: 320000, wins: 6, winRate: 67 },
      { name: "Rwanda Utilities", revenue: 280000, wins: 5, winRate: 83 },
      { name: "City of Kigali", revenue: 195000, wins: 4, winRate: 57 },
    ],
    "12m": [
      { name: "Ministry of Health", revenue: 850000, wins: 15, winRate: 75 },
      { name: "Ministry of Education", revenue: 620000, wins: 12, winRate: 67 },
      { name: "Rwanda Utilities", revenue: 540000, wins: 10, winRate: 83 },
      { name: "City of Kigali", revenue: 380000, wins: 8, winRate: 57 },
      { name: "Ministry of Finance", revenue: 290000, wins: 6, winRate: 72 },
    ],
  };

  const topClients = allClients[timeRange as keyof typeof allClients] || allClients["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="pb-4">
        <div className="space-y-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4" />
              Top Clients
            </CardTitle>
            <CardDescription className="text-xs">By revenue</CardDescription>
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit">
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
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {topClients.map((client, index) => (
          <div key={client.name} className="flex items-center justify-between p-2 border rounded-lg">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="w-6 h-6 flex items-center justify-center text-xs">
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
      </CardContent>
    </Card>
  );
}

export function BestPerformingCategories() {
  const [timeRange, setTimeRange] = React.useState("6m");

  const allCategories: Record<string, CategoryDataPoint[]> = {
    "3m": [
      { category: "Consulting", winRate: 80, avgValue: 125000 },
      { category: "Services", winRate: 72, avgValue: 95000 },
    ],
    "6m": [
      { category: "Consulting", winRate: 80, avgValue: 125000 },
      { category: "Services", winRate: 72, avgValue: 95000 },
      { category: "Supplies", winRate: 68, avgValue: 75000 },
    ],
    "12m": [
      { category: "Consulting", winRate: 80, avgValue: 125000 },
      { category: "Services", winRate: 72, avgValue: 95000 },
      { category: "Supplies", winRate: 68, avgValue: 75000 },
      { category: "Maintenance", winRate: 65, avgValue: 65000 },
    ],
  };

  const bestCategories = allCategories[timeRange as keyof typeof allCategories] || allCategories["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="pb-4">
        <div className="space-y-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4" />
              Best Categories
            </CardTitle>
            <CardDescription className="text-xs">Top performers</CardDescription>
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit">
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
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {bestCategories.map((category) => (
          <div key={category.category} className="flex items-center justify-between p-2 border rounded-lg border-green-200">
            <div>
              <div className="font-medium text-sm">{category.category}</div>
              <div className="text-xs text-muted-foreground">
                Avg value: ${(category.avgValue / 1000).toFixed(0)}k
              </div>
            </div>
            <Badge variant="default" className="bg-green-600">{category.winRate}% win rate</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function WorstPerformingCategories() {
  const [timeRange, setTimeRange] = React.useState("6m");

  const allCategories: Record<string, CategoryDataPoint[]> = {
    "3m": [
      { category: "Construction", winRate: 45, avgValue: 180000 },
      { category: "IT Services", winRate: 52, avgValue: 110000 },
    ],
    "6m": [
      { category: "Construction", winRate: 45, avgValue: 180000 },
      { category: "IT Services", winRate: 52, avgValue: 110000 },
    ],
    "12m": [
      { category: "Construction", winRate: 45, avgValue: 180000 },
      { category: "IT Services", winRate: 52, avgValue: 110000 },
      { category: "Manufacturing", winRate: 48, avgValue: 165000 },
    ],
  };

  const worstCategories = allCategories[timeRange as keyof typeof allCategories] || allCategories["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="pb-4">
        <div className="space-y-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingDown className="h-4 w-4" />
              Worst Categories
            </CardTitle>
            <CardDescription className="text-xs">Low performers</CardDescription>
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit">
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
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {worstCategories.map((category) => (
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
      </CardContent>
    </Card>
  );
}

export function AvgTenderValueBySector() {
  const [timeRange, setTimeRange] = React.useState("6m");

  const allSectors: Record<string, SectorDataPoint[]> = {
    "3m": [
      { sector: "Healthcare", value: 145000 },
      { sector: "Education", value: 120000 },
      { sector: "Infrastructure", value: 280000 },
    ],
    "6m": [
      { sector: "Healthcare", value: 145000 },
      { sector: "Education", value: 120000 },
      { sector: "Infrastructure", value: 280000 },
      { sector: "Technology", value: 95000 },
      { sector: "Agriculture", value: 75000 },
    ],
    "12m": [
      { sector: "Healthcare", value: 145000 },
      { sector: "Education", value: 120000 },
      { sector: "Infrastructure", value: 280000 },
      { sector: "Technology", value: 95000 },
      { sector: "Agriculture", value: 75000 },
      { sector: "Energy", value: 195000 },
    ],
  };

  const sectors = allSectors[timeRange as keyof typeof allSectors] || allSectors["6m"];

  return (
    <Card className="w-full shadow-none border-none">
      <CardHeader className="pb-4">
        <div className="space-y-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4" />
              Avg Value by Sector
            </CardTitle>
            <CardDescription className="text-xs">Tender values</CardDescription>
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit">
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
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {sectors.map((sector) => (
          <div key={sector.sector} className="flex items-center justify-between p-2 border rounded-lg">
            <div className="font-medium text-sm">{sector.sector}</div>
            <div className="text-sm font-bold">${(sector.value / 1000).toFixed(0)}k</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

