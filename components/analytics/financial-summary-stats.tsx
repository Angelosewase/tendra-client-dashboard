"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, DollarSign } from "lucide-react";

export function FinancialSummaryStats() {
  // Mock data - in real app, this would come from API
  const averageBidAmount = 125000;
  const averageContractValueWon = 145000;
  const averageProfitMargin = 18.5;
  const budgetVariance = -3.2;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Financial Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">Avg. Bid Amount</div>
          <div className="text-2xl font-bold">${(averageBidAmount / 1000).toFixed(0)}k</div>
        </div>
        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">Avg. Contract Value Won</div>
          <div className="text-2xl font-bold text-green-600">${(averageContractValueWon / 1000).toFixed(0)}k</div>
        </div>
        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">Avg. Profit Margin</div>
          <div className="text-2xl font-bold text-green-600">{averageProfitMargin}%</div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="h-3 w-3 text-green-600" />
            <span>2.1% improvement</span>
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">Budget Variance</div>
          <div className={`text-2xl font-bold ${budgetVariance >= 0 ? "text-green-600" : "text-red-600"}`}>
            {budgetVariance >= 0 ? "+" : ""}{budgetVariance}%
          </div>
          <Badge variant={budgetVariance >= 0 ? "default" : "destructive"} className="mt-1">
            {budgetVariance >= 0 ? "Under budget" : "Over budget"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

