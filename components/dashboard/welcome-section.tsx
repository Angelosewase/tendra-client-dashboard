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
      <div className="w-full flex items-center justify-between">
        <h2 className="text-4xl text-foreground">
          Welcome back, {userName}
        </h2>
        <button
          className="group relative flex items-center gap-3 pl-6 pr-8 py-3 bg-gradient-to-r from-primary via-indigo-500 to-purple-500 text-white rounded-full shadow-lg hover:scale-105 hover:shadow-2xl transition-all duration-200 font-semibold text-base focus:outline-none overflow-hidden"
        >
          <span className="absolute left-4 flex items-center justify-center w-5 h-5 bg-white/20 rounded-full group-hover:bg-white/30 transition">
            <svg
              className="w-4 h-4 text-white group-hover:text-primary transition"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </span>
          <span className="ml-4 z-10">Create Project</span>
          <span className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-gradient-to-tr from-primary/50 to-purple-500/60 rounded-full blur-xl opacity-60" />
        </button>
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
