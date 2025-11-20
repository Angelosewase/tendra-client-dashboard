"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

export function BidPreparationEfficiency() {
  // Mock data - in real app, this would come from API
  const averageBidPrepTime = 12; // days
  const timeLostByPoorPlanning = 3.5; // days
  const bidCompletionRate = 78; // percentage

  return (
    <Card className="w-full shadow-none border-none h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5" />
          Bid Preparation Efficiency
        </CardTitle>
        <CardDescription>
          Time management and process metrics
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Avg. Prep Time</div>
            <div className="text-2xl font-bold">{averageBidPrepTime} days</div>
            <p className="text-xs text-muted-foreground">From registration to submission</p>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Time Lost by Poor Planning</div>
            <div className="text-2xl font-bold text-red-600">{timeLostByPoorPlanning} days</div>
            <Badge variant="destructive" className="mt-1 text-xs">
              Needs improvement
            </Badge>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-sm text-muted-foreground">Bid Completion Rate</div>
          <div className="text-2xl font-bold text-green-600">{bidCompletionRate}%</div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <CheckCircle2 className="h-3 w-3 text-green-600" />
            <span>Finished and ready before deadline</span>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}

