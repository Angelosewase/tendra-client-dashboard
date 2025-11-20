"use client";

import React from "react";
import { Users, UserPlus, Laptop } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface StatCardProps {
  label: string;
  value?: string;
  className?: string;
  customContent?: React.ReactNode;
}

function StatCard({ label, value, className, customContent }: StatCardProps) {
  return (
    <div className="space-y-2 min-w-[120px] flex items-end gap-2">
      <label className="text-sm font-medium text-muted-foreground">{label}</label>
      {customContent ? (
        customContent
      ) : (
        <div className={className}>
          <span className="text-lg font-semibold">{value}</span>
        </div>
      )}
    </div>
  );
}

interface SummaryStatProps {
  icon: React.ElementType;
  value: number | string;
  label: string;
}

function SummaryStat({ icon: Icon, value, label }: SummaryStatProps) {
  return (
    <div className="relative flex items-end">
      <div className="-left-2 -top-1">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="pl-4">
        <p className="text-5xl font-light text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

const statCardData: Array<{
  label: string;
  value?: string;
  className?: string;
  customContent?: React.ReactNode;
}> = [
  {
    label: "Bids",
    value: "74",
    className: "text-center flex items-center justify-start mx-1",
  },
  {
    label: "Awards",
    value: "12",
    className: "text-center flex items-center justify-start mx-1",
  },
  {
    label: "Prep progress",
    value: "60%",
    className: "text-center flex items-center justify-start mx-1",
  },
  {
    label: "Compliance",
    value: "92%",
    className: "text-center flex items-center justify-start text-foreground mx-1",
  },
];

const summaryStats = [
  { icon: Users, value: "$12.4M", label: "Total value of tenders" },
  { icon: UserPlus, value: 54, label: "Tenders this year" },
  { icon: Laptop, value: "22%", label: "Win rate" },
];

export function WelcomeSection() {
  const { user } = useAuth();
  const userName = user?.firstName || "";

  return (
    <div className=" space-y-6 p-8">
      {/* Welcome Header */}
      <div>
        <h2 className="text-4xl text-foreground">
          Welcome back, {userName}
        </h2>
      </div>

      {/* Main Content Grid */}
      <div className="flex items-end justify-between gap-8 mt-8 ">
        {/* Stat Cards */}
        <div className=" flex gap-4  items-end ">
          {statCardData.map((data) => (
            <StatCard
              key={data.label}
              label={data.label}
              value={data.value}
              className={data.className}
              customContent={data.customContent}
            />
          ))}
        </div>

        {/* Summary Stats */}
        <div className="flex gap-8 lg:justify-start">
          {summaryStats.map((stat) => (
            <SummaryStat
              key={stat.label}
              icon={stat.icon}
              value={stat.value}
              label={stat.label}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
