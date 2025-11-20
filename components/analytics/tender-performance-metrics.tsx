"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Target } from "lucide-react";

export function TenderPerformanceMetrics() {
  // Mock data - in real app, this would come from API
  const winRate = 65.5;
  const lossRate = 34.5;
  const totalBids = 47;
  const winsByValue = 1250000;
  const winsByCount = 31;

  return (
    <Card className="shadow-none border-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Tender Performance Metrics
        </CardTitle>
        <CardDescription>
          Key performance indicators
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Win Rate</div>
            <div className="text-2xl font-bold text-green-600">{winRate}%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span>5% than last month</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Loss Rate</div>
            <div className="text-2xl font-bold text-red-600">{lossRate}%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 text-red-600" />
              <span>3% than last month</span>
            </div>
          </div>
        </div>

        <div className="space-y-1 pt-2 border-t">
          <div className="text-sm text-muted-foreground">Total Bids Submitted</div>
          <div className="text-2xl font-bold">{totalBids}</div>
          <p className="text-xs text-muted-foreground">This period</p>
        </div>

        {/* Wins by Value vs Count */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Wins by Value</div>
            <div className="text-xl font-bold">${(winsByValue / 1000000).toFixed(2)}M</div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Wins by Count</div>
            <div className="text-xl font-bold">{winsByCount}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

