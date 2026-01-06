"use client";

import { useState } from "react";
import { Id } from "@/convex/_generated/dataModel";
import { TenderTabProps } from "./types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DollarSign,
  Calculator,
  Receipt,
  TrendingUp,
  CreditCard,
  Calendar,
  BarChart3,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { BidFinancialOverview } from "../tender-financials/bid-financial-overview";
import { BudgetPlan } from "../tender-financials/budget-plan";
import { ExpensesTracker } from "../tender-financials/expenses-tracker";
import { FinancialHealthDashboard } from "../tender-financials/financial-health-dashboard";
import { PaymentStatus } from "../tender-financials/payment-status";
import { CashFlowTimeline } from "../tender-financials/cash-flow-timeline";

type SectionId =
  | "overview"
  | "budget"
  | "expenses"
  | "health"
  | "payments"
  | "cashflow"
  | "profitability"
  | null;

interface Section {
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  component: React.ComponentType<any>;
  props?: Record<string, any>;
}

const sections: Section[] = [
  {
    id: "overview",
    label: "Bid Financial Overview",
    icon: DollarSign,
    title: "Bid Financial Overview",
    subtitle: "Final submitted contract price and bid structure",
    component: BidFinancialOverview,
  },
  {
    id: "budget",
    label: "Budget Plan",
    icon: Calculator,
    title: "Budget Plan (Pre-Execution)",
    subtitle: "Total planned cost and category budgets",
    component: BudgetPlan,
  },
  {
    id: "expenses",
    label: "Expenses Tracker",
    icon: Receipt,
    title: "Expenses Tracker (Actual)",
    subtitle: "Track actual expenses and spending",
    component: ExpensesTracker,
  },
  {
    id: "health",
    label: "Financial Health Dashboard",
    icon: TrendingUp,
    title: "Financial Health Dashboard",
    subtitle: "Auto-calculated financial metrics and alerts",
    component: FinancialHealthDashboard,
  },
  {
    id: "payments",
    label: "Payment Status",
    icon: CreditCard,
    title: "Payment Status (Client → Contractor)",
    subtitle: "Track client payments and outstanding balances",
    component: PaymentStatus,
  },
  {
    id: "cashflow",
    label: "Cash Flow Timeline",
    icon: Calendar,
    title: "Cash Flow Timeline",
    subtitle: "Inflow and outflow tracking over time",
    component: CashFlowTimeline,
  },
  {
    id: "profitability",
    label: "Profitability Summary",
    icon: BarChart3,
    title: "Profitability Summary (Final)",
    subtitle: "Final revenue, cost, and profit analysis",
    component: FinancialHealthDashboard,
    props: { isFinalSummary: true },
  },
];

interface TenderFinancialsTabProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

export default function TenderFinancialsTab({ tender, tenderId }: TenderFinancialsTabProps) {
  const [selectedSection, setSelectedSection] = useState<SectionId>(null);

  const currentSection = sections.find((s) => s.id === selectedSection);

  const handleBack = () => {
    setSelectedSection(null);
  };

  // Render main sections view
  if (!selectedSection) {
    return (
      <div className="max-w-4xl mx-auto mt-10 space-y-12">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">
            Financial Management
          </h2>
          <p className="text-muted-foreground">
            Monitor and manage all financial aspects of your tender—from bid
            submission to final profitability. Choose a section below to get
            started.
          </p>
        </div>
        <div className="space-y-4">
          {sections.map((section, index) => {
            const Icon = section.icon;
            const borderColors = [
              "border-emerald-500",
              "border-blue-500",
              "border-orange-500",
              "border-purple-500",
              "border-teal-500",
              "border-pink-500",
              "border-indigo-500",
            ];
            const borderColor = borderColors[index % borderColors.length];

            return (
              <Card
                key={section.id}
                className="p-0 max-w-lg hover:bg-muted/50 transition-all duration-300 hover:scale-105 cursor-pointer"
                onClick={() => setSelectedSection(section.id)}
              >
                <CardHeader className="px-0 mb-0 flex items-center justify-between">
                  <div className="flex items-stretch gap-4 h-20">
                    <div
                      className={`w-20 h-full min-h-[4rem] rounded-l-xl border-2 ${borderColor} flex items-center justify-center bg-muted/50 shrink-0`}
                    >
                      <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                        <Icon className="h-5 w-5 text-foreground" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <CardTitle className="text-base font-semibold">
                        {section.label}
                      </CardTitle>
                      <CardDescription className="text-sm text-muted-foreground leading-relaxed">
                        {section.subtitle}
                      </CardDescription>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground ml-2 mr-4" />
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Render section content
  if (currentSection) {
    const SectionComponent = currentSection.component;
    const sectionProps = { tender, tenderId, ...(currentSection.props || {}) };

    return (
      <div className="w-full">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight">
              {currentSection.title}
            </h2>
            {/* <p className="text-muted-foreground">
              {currentSection.subtitle}
            </p> */}
          </div>
        </div>
        <SectionComponent {...sectionProps} />
      </div>
    );
  }

  return null;
}
