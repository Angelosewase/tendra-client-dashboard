"use client";

import React, { useState } from "react";
import { Users, UserPlus, Laptop, MoreVertical, Receipt, Upload, Flag, Plus } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "../ui/button";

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

interface QuickAction {
  label: string;
  icon: React.ElementType;
  onClick?: () => void;
}

function QuickActionsMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const actions: QuickAction[] = [
    { label: "Record Expense", icon: Receipt },
    { label: "Upload Document", icon: Upload },
    { label: "Add Milestone", icon: Flag },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center w-10 h-10 rounded-lg text-muted-foreground hover:bg-gray-100 transition-colors duration-150"
        aria-label="Quick actions"
      >
        <MoreVertical className="w-5 h-5" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-md z-50 overflow-hidden">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => {
                  action.onClick?.();
                  setIsOpen(false);
                }}
                className="w-full px-4 py-3 text-left text-sm font-medium text-foreground hover:bg-gray-50 flex items-center gap-3 transition-colors duration-150 border-b last:border-b-0"
              >
                <Icon className="w-4 h-4 text-muted-foreground" />
                {action.label}
              </button>
            );
          })}
        </div>
      )}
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
  const userName = user?.firstName || "User";

  return (
    <div className="space-y-6 p-8">
      {/* Welcome Header */}
      <div className="w-full flex items-center justify-between">
        <h2 className="text-3xl font-semibold">
          Good to see you, {userName}!
        </h2>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create Project
          </Button>
          {/* <QuickActionsMenu /> */}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="flex items-end justify-between gap-8 mt-8">
        {/* Stat Cards */}
        <div className="flex gap-4 items-end">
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