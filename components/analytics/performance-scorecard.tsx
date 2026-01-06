"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, MoreVertical } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";

type ScorecardItemProps = {
  title: string;
  value: string | number;
  change: number;
  trend: "up" | "down";
  color: "green" | "red";
};

function ScorecardItem({
  title,
  value,
  change,
  trend,
  color,
}: ScorecardItemProps) {
  return (
    <Card className="relative overflow-hidden  border-none py-1 hover:scale-105 transition-all duration-300 hover:cursor-pointer rounded-lg">
      <div
        className={`absolute left-0 top-4 h-10 w-1 rounded-r-md ${
          color === "green" ? "bg-green-500" : "bg-red-500"
        }`}
      ></div>
      <CardHeader className="  p-3 px-5 flex flex-row items-center -mb-4 justify-between space-y-0  ">
        <CardTitle className=" font-normal text-muted-foreground">
          {title}
        </CardTitle>
        {/* <button className="text-muted-foreground hover:text-foreground">
          <MoreVertical className="h-4 w-4" />
        </button> */}
      </CardHeader>
      <CardContent className="space-y-1  mt-0">
        <div className="text-2xl font-semibold">{value}</div>
        <div className="flex items-center gap-1">
          {trend === "up" ? (
            <TrendingUp className="h-3 w-3 text-green-600" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-600" />
          )}
          <span
            className={`text-xs ${
              trend === "up" ? "text-green-600" : "text-red-600"
            }`}
          >
            {change}%
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function PerformanceScorecard() {
  const { user } = useAuth();
  const scorecardData = useQuery(
    api.analytics.getPerformanceScorecard,
    user?.id ? { userId: user.id } : "skip"
  );

  if (!scorecardData) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-none py-1 rounded-lg animate-pulse">
            <CardHeader className="p-3 px-5 flex flex-row items-center -mb-4 justify-between space-y-0">
              <div className="h-4 w-24 bg-muted rounded"></div>
            </CardHeader>
            <CardContent className="space-y-1 mt-0">
              <div className="h-8 w-20 bg-muted rounded"></div>
              <div className="h-4 w-16 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const data = [
    {
      key: "totalTenders",
      title: "Total Tenders",
      value: scorecardData.totalTenders,
      change: Math.abs(scorecardData.totalTendersChange),
      trend: scorecardData.totalTendersChange >= 0 ? ("up" as const) : ("down" as const),
      color: scorecardData.totalTendersChange >= 0 ? ("green" as const) : ("red" as const),
    },
    {
      key: "totalWon",
      title: "Total Won",
      value: scorecardData.totalWon,
      change: Math.abs(scorecardData.totalWonChange),
      trend: scorecardData.totalWonChange >= 0 ? ("up" as const) : ("down" as const),
      color: scorecardData.totalWonChange >= 0 ? ("green" as const) : ("red" as const),
    },
    {
      key: "totalValue",
      title: "Total Tenders Value",
      value: `$${scorecardData.totalValue.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      change: Math.abs(scorecardData.totalValueChange),
      trend: scorecardData.totalValueChange >= 0 ? ("up" as const) : ("down" as const),
      color: scorecardData.totalValueChange >= 0 ? ("green" as const) : ("red" as const),
    },
    {
      key: "totalMargin",
      title: "Total Margin",
      value: `$${scorecardData.totalMargin.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      change: Math.abs(scorecardData.totalMarginChange),
      trend: scorecardData.totalMarginChange >= 0 ? ("up" as const) : ("down" as const),
      color: scorecardData.totalMarginChange >= 0 ? ("green" as const) : ("red" as const),
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {data.map((item) => (
        <ScorecardItem
          key={item.key}
          title={item.title}
          value={item.value}
          change={item.change}
          trend={item.trend}
          color={item.color}
        />
      ))}
    </div>
  );
}
