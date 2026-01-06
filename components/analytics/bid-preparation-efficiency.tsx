"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";

export function BidPreparationEfficiency() {
  const { user } = useAuth();
  const efficiencyData = useQuery(
    api.analytics.getBidPreparationEfficiency,
    user?.id ? { userId: user.id } : "skip"
  );

  if (!efficiencyData) {
    return (
      <Card className="w-full shadow-none border-none h-full animate-pulse">
        <CardHeader className="pb-3">
          <div className="h-6 w-48 bg-muted rounded"></div>
          <div className="h-4 w-64 bg-muted rounded mt-2"></div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="h-32 bg-muted rounded-lg"></div>
            <div className="h-32 bg-muted rounded-lg"></div>
          </div>
          <div className="h-24 bg-muted rounded-lg"></div>
        </CardContent>
      </Card>
    );
  }

  const averageBidPrepTime = efficiencyData.averageBidPrepTime;
  const timeLostByPoorPlanning = efficiencyData.timeLostByPoorPlanning;
  const bidCompletionRate = efficiencyData.bidCompletionRate;

  return (
    <Card className="w-full shadow-none border-none h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <CheckCircle2 className="h-5 w-5 text-primary" />
          Bid Preparation Efficiency
        </CardTitle>
        <CardDescription className="text-xs mt-1">
          Time management and process metrics
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2 p-3 rounded-lg bg-muted/30 border border-border/50">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Avg. Prep Time</div>
            </div>
            <div className="text-3xl font-bold tracking-tight">{averageBidPrepTime}</div>
            <p className="text-xs text-muted-foreground">days from registration to submission</p>
          </div>
          <div className="space-y-2 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-destructive" />
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Time Lost</div>
            </div>
            <div className="text-3xl font-bold tracking-tight text-destructive">{timeLostByPoorPlanning}</div>
            <div className="flex items-center gap-2">
              <Badge variant="destructive" className="text-xs px-2 py-0.5">
                Needs improvement
              </Badge>
              <p className="text-xs text-muted-foreground">by poor planning</p>
            </div>
          </div>
        </div>

        <div className="space-y-2 p-4 rounded-lg bg-green-500/5 border border-green-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Completion Rate</div>
            </div>
            <div className="text-2xl font-bold text-green-600">{bidCompletionRate}%</div>
          </div>
          <p className="text-xs text-muted-foreground">Finished and ready before deadline</p>
        </div>
      </CardContent>
    </Card>
  );
}

