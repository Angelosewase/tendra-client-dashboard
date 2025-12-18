"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, MoreVertical } from "lucide-react";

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
  // Mock data - in real app, this would come from API
  const scorecardData = [
    {
      key: "totalTenders",
      title: "Total Tenders",
      value: 156,
      change: 12,
      trend: "up" as "up" | "down",
      color: "green" as "green" | "red",
    },
    {
      key: "totalWon",
      title: "Total Won",
      value: 89,
      change: 8,
      trend: "down" as "up" | "down",
      color: "red" as "green" | "red",
    },
    {
      key: "totalValue",
      title: "Total Tenders Value",
      value: "$21,500.00",
      change: 12,
      trend: "up" as "up" | "down",
      color: "green" as "green" | "red",
    },
    {
      key: "totalMargin",
      title: "Total Margin",
      value: "$5,392.00",
      change: 8,
      trend: "down" as "up" | "down",
      color: "red" as "green" | "red",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {scorecardData.map((item) => (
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
