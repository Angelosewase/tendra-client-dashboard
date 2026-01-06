"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";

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
  const { user } = useAuth();
  const [timeRange, setTimeRange] = React.useState<"3m" | "6m" | "12m">("6m");

  const topClients = useQuery(
    api.analytics.getTopClientsByRevenue,
    user?.id ? { userId: user.id, timeRange } : "skip"
  );

  if (!topClients) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse">
        <CardHeader className="pb-4">
          <div className="h-6 w-40 bg-muted rounded"></div>
          <div className="h-8 w-32 bg-muted rounded mt-2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded-lg"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const clientsData = topClients.length > 0 ? topClients : [];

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
        {clientsData.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">No client data available</p>
        ) : (
          clientsData.map((client, index) => (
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
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function BestPerformingCategories() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = React.useState<"3m" | "6m" | "12m">("6m");

  const bestCategories = useQuery(
    api.analytics.getBestPerformingCategories,
    user?.id ? { userId: user.id, timeRange } : "skip"
  );

  if (!bestCategories) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse">
        <CardHeader className="pb-4">
          <div className="h-6 w-40 bg-muted rounded"></div>
          <div className="h-8 w-32 bg-muted rounded mt-2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded-lg"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const categoriesData = bestCategories.length > 0 ? bestCategories : [];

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
        {categoriesData.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">No category data available</p>
        ) : (
          categoriesData.map((category) => (
          <div key={category.category} className="flex items-center justify-between p-2 border rounded-lg border-green-200">
            <div>
              <div className="font-medium text-sm">{category.category}</div>
              <div className="text-xs text-muted-foreground">
                Avg value: ${(category.avgValue / 1000).toFixed(0)}k
              </div>
            </div>
            <Badge variant="default" className="bg-green-600">{category.winRate}% win rate</Badge>
          </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function WorstPerformingCategories() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = React.useState<"3m" | "6m" | "12m">("6m");

  const worstCategories = useQuery(
    api.analytics.getWorstPerformingCategories,
    user?.id ? { userId: user.id, timeRange } : "skip"
  );

  if (!worstCategories) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse">
        <CardHeader className="pb-4">
          <div className="h-6 w-40 bg-muted rounded"></div>
          <div className="h-8 w-32 bg-muted rounded mt-2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded-lg"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const categoriesData = worstCategories.length > 0 ? worstCategories : [];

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
        {categoriesData.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">No category data available</p>
        ) : (
          categoriesData.map((category) => (
          <div key={category.category} className="flex items-center justify-between p-2 border rounded-lg border-red-200">
            <div>
              <div className="font-medium text-sm">{category.category}</div>
              <div className="text-xs text-muted-foreground">
                Avg value: ${(category.avgValue / 1000).toFixed(0)}k
              </div>
            </div>
            <Badge variant="destructive">{category.winRate}% win rate</Badge>
          </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function AvgTenderValueBySector() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = React.useState<"3m" | "6m" | "12m">("6m");

  const sectors = useQuery(
    api.analytics.getAvgTenderValueBySector,
    user?.id ? { userId: user.id, timeRange } : "skip"
  );

  if (!sectors) {
    return (
      <Card className="w-full shadow-none border-none animate-pulse">
        <CardHeader className="pb-4">
          <div className="h-6 w-40 bg-muted rounded"></div>
          <div className="h-8 w-32 bg-muted rounded mt-2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded-lg"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const sectorsData = sectors.length > 0 ? sectors : [];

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
        {sectorsData.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">No sector data available</p>
        ) : (
          sectorsData.map((sector) => (
          <div key={sector.sector} className="flex items-center justify-between p-2 border rounded-lg">
            <div className="font-medium text-sm">{sector.sector}</div>
            <div className="text-sm font-bold">${(sector.value / 1000).toFixed(0)}k</div>
          </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

