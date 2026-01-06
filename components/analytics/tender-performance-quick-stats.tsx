"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Target, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";

export function TenderPerformanceQuickStats() {
  const { user } = useAuth();
  const stats = useQuery(
    api.analytics.getTenderPerformanceStats,
    user?.id ? { userId: user.id } : "skip"
  );

  if (!stats) {
    return (
      <Card className="h-full shadow-none border-none animate-pulse">
        <CardHeader className="pb-3">
          <div className="h-6 w-40 bg-muted rounded"></div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="h-32 bg-muted rounded-lg"></div>
            <div className="h-32 bg-muted rounded-lg"></div>
          </div>
          <div className="h-24 bg-muted rounded-lg"></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-20 bg-muted rounded-lg"></div>
            <div className="h-20 bg-muted rounded-lg"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const winRate = stats.winRate;
  const lossRate = stats.lossRate;
  const totalBids = stats.totalBids;
  const winsByValue = stats.winsByValue;
  const winsByCount = stats.winsByCount;

  return (
    <Card className="h-full shadow-none border-none">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Target className="h-5 w-5 text-primary" />
          Tender Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Win/Loss Rates */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Win Rate</div>
            </div>
            <div className="text-3xl font-bold tracking-tight text-green-600">{winRate}%</div>
            <Badge variant="outline" className="text-xs px-2 py-0.5 border-green-500/30 text-green-600">
              +5% vs last month
            </Badge>
          </div>
          <div className="space-y-2 p-3 rounded-lg bg-red-500/5 border border-red-500/20">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Loss Rate</div>
            </div>
            <div className="text-3xl font-bold tracking-tight text-red-600">{lossRate}%</div>
            <Badge variant="outline" className="text-xs px-2 py-0.5 border-red-500/30 text-red-600">
              -3% vs last month
            </Badge>
          </div>
        </div>

        {/* Total Bids */}
        <div className="space-y-2 p-4 rounded-lg bg-muted/30 border border-border/50">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Bids</div>
          </div>
          <div className="text-3xl font-bold tracking-tight">{totalBids}</div>
          {/* <p className="text-xs text-muted-foreground">Submitted this period</p> */}
        </div>

        {/* Wins Breakdown */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t">
          <div className="space-y-1.5 p-3 rounded-lg bg-muted/20">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Wins by Value</div>
            <div className="text-2xl font-bold tracking-tight">${(winsByValue / 1000000).toFixed(2)}M</div>
          </div>
          <div className="space-y-1.5 p-3 rounded-lg bg-muted/20">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Wins by Count</div>
            <div className="text-2xl font-bold tracking-tight">{winsByCount}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

