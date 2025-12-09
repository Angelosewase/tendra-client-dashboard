"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TenderTabProps } from "../tender/types";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { format } from "date-fns";

interface CashFlowEntry {
  id: string;
  date: string;
  type: "inflow" | "outflow";
  description: string;
  amount: number;
  category?: string;
}

export function CashFlowTimeline({ tender }: TenderTabProps) {
  // Mock data - in real app, this would come from payment status and expenses
  const [cashFlowEntries] = useState<CashFlowEntry[]>([
    {
      id: "1",
      date: new Date(2024, 0, 14).toISOString().split("T")[0],
      type: "inflow",
      description: "Initial Payment - Received",
      amount: tender.value * 0.3 || 0,
      category: "Payment",
    },
    {
      id: "2",
      date: new Date(2024, 0, 15).toISOString().split("T")[0],
      type: "outflow",
      description: "Construction Materials - Cement",
      amount: 15000,
      category: "Materials",
    },
    {
      id: "3",
      date: new Date(2024, 0, 31).toISOString().split("T")[0],
      type: "outflow",
      description: "Labor Payment - January",
      amount: 8500,
      category: "Labor",
    },
    {
      id: "4",
      date: new Date(2024, 1, 5).toISOString().split("T")[0],
      type: "outflow",
      description: "Equipment Rental",
      amount: 5000,
      category: "Logistics",
    },
    {
      id: "5",
      date: new Date(2024, 3, 10).toISOString().split("T")[0],
      type: "inflow",
      description: "Mid-Project Payment - Partial",
      amount: tender.value * 0.2 || 0,
      category: "Payment",
    },
  ]);

  const formatCurrency = (amount: number) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: tender.currency || "USD",
        maximumFractionDigits: 0,
      }).format(amount);
    } catch {
      return `${amount.toLocaleString()} ${tender.currency || "USD"}`;
    }
  };

  // Sort entries by date
  const sortedEntries = useMemo(() => {
    return [...cashFlowEntries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [cashFlowEntries]);

  // Calculate running balance
  const entriesWithBalance = useMemo(() => {
    let runningBalance = 0;
    return sortedEntries.map((entry) => {
      if (entry.type === "inflow") {
        runningBalance += entry.amount;
      } else {
        runningBalance -= entry.amount;
      }
      return {
        ...entry,
        balance: runningBalance,
      };
    });
  }, [sortedEntries]);

  const totalInflow = useMemo(() => {
    return cashFlowEntries
      .filter((e) => e.type === "inflow")
      .reduce((sum, e) => sum + e.amount, 0);
  }, [cashFlowEntries]);

  const totalOutflow = useMemo(() => {
    return cashFlowEntries
      .filter((e) => e.type === "outflow")
      .reduce((sum, e) => sum + e.amount, 0);
  }, [cashFlowEntries]);

  const netCashFlow = totalInflow - totalOutflow;
  const currentBalance =
    entriesWithBalance[entriesWithBalance.length - 1]?.balance || 0;

  // Future projections (mock - in real app, this would use planned data)
  const futureProjections = useMemo(() => {
    const projections: CashFlowEntry[] = [];
    const bidAmount = tender.value || 0;

    // Projected inflows based on payment schedule
    const projectedPayments = [
      {
        date: new Date(2024, 6, 15).toISOString().split("T")[0],
        description: "Final Payment - Projected",
        amount: bidAmount * 0.3,
      },
    ];

    // Projected outflows (assuming continuation of spending pattern)
    const avgDailyOutflow = totalOutflow / 120; // Average per day (120 days elapsed)
    const daysRemaining = 180; // Rough estimate
    const projectedOutflow = avgDailyOutflow * daysRemaining;

    projections.push(
      ...projectedPayments.map((p) => ({
        id: `proj-inflow-${p.date}`,
        ...p,
        type: "inflow" as const,
        category: "Payment",
      })),
      {
        id: "proj-outflow-remaining",
        date: new Date(2024, 9, 15).toISOString().split("T")[0],
        type: "outflow" as const,
        description: "Projected Expenses - Remaining",
        amount: projectedOutflow,
        category: "Projected",
      }
    );

    return projections;
  }, [tender.value, totalOutflow]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <ArrowUp className="h-4 w-4 text-green-600" />
              Total Inflow
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalInflow)}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <ArrowDown className="h-4 w-4 text-red-600" />
              Total Outflow
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalOutflow)}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <TrendingUp className="h-4 w-4" />
              Net Cash Flow
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div
              className={`text-2xl font-bold ${
                netCashFlow >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {formatCurrency(netCashFlow)}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <Calendar className="h-4 w-4" />
              Current Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div
              className={`text-2xl font-bold ${
                currentBalance >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {formatCurrency(currentBalance)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cash Flow Timeline */}
      <Card className="shadow-none border-none p-4 bg-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Cash Flow Timeline
          </CardTitle>
          <CardDescription>
            Chronological record of cash inflows and outflows
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-6">
            {/* Inflow Log */}
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                Inflow Log
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entriesWithBalance
                    .filter((e) => e.type === "inflow")
                    .map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>
                          {format(new Date(entry.date), "MMM dd, yyyy")}
                        </TableCell>
                        <TableCell className="font-medium">
                          {entry.description}
                        </TableCell>
                        <TableCell>
                          {entry.category && (
                            <Badge variant="outline">{entry.category}</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-green-600 font-bold">
                          {formatCurrency(entry.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  {entriesWithBalance.filter((e) => e.type === "inflow")
                    .length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center text-muted-foreground"
                      >
                        No inflows recorded yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Outflow Log */}
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-red-600" />
                Outflow Log
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entriesWithBalance
                    .filter((e) => e.type === "outflow")
                    .map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>
                          {format(new Date(entry.date), "MMM dd, yyyy")}
                        </TableCell>
                        <TableCell className="font-medium">
                          {entry.description}
                        </TableCell>
                        <TableCell>
                          {entry.category && (
                            <Badge variant="outline">{entry.category}</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-red-600 font-bold">
                          {formatCurrency(entry.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  {entriesWithBalance.filter((e) => e.type === "outflow")
                    .length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center text-muted-foreground"
                      >
                        No outflows recorded yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Combined Timeline with Running Balance */}
            <div>
              <h3 className="text-lg font-semibold mb-4">
                Complete Timeline with Running Balance
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">
                      Running Balance
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entriesWithBalance.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>
                        {format(new Date(entry.date), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            entry.type === "inflow" ? "default" : "destructive"
                          }
                          className={
                            entry.type === "inflow"
                              ? "bg-green-500"
                              : "bg-red-500"
                          }
                        >
                          {entry.type === "inflow" ? (
                            <ArrowUp className="h-3 w-3 mr-1" />
                          ) : (
                            <ArrowDown className="h-3 w-3 mr-1" />
                          )}
                          {entry.type === "inflow" ? "Inflow" : "Outflow"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {entry.description}
                      </TableCell>
                      <TableCell>
                        {entry.category && (
                          <Badge variant="outline">{entry.category}</Badge>
                        )}
                      </TableCell>
                      <TableCell
                        className={`text-right font-bold ${
                          entry.type === "inflow"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {entry.type === "inflow" ? "+" : "-"}
                        {formatCurrency(entry.amount)}
                      </TableCell>
                      <TableCell
                        className={`text-right font-bold ${
                          entry.balance >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {formatCurrency(entry.balance)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Future Projections */}
            <div className="mt-16">
              <h3 className="text-lg font-semibold mb-4">Future Projections</h3>
              <Card className="shadow-none border-none p-0 bg-transparent">
                <CardHeader>
                  <CardTitle className="text-base">
                    Projected Cash Movements
                  </CardTitle>
                  <CardDescription>
                    Based on planned vs actual cash movements
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {futureProjections.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell>
                            {format(new Date(entry.date), "MMM dd, yyyy")}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                entry.type === "inflow"
                                  ? "default"
                                  : "destructive"
                              }
                              className={
                                entry.type === "inflow"
                                  ? "bg-green-500"
                                  : "bg-orange-500"
                              }
                            >
                              {entry.type === "inflow" ? (
                                <ArrowUp className="h-3 w-3 mr-1" />
                              ) : (
                                <ArrowDown className="h-3 w-3 mr-1" />
                              )}
                              {entry.type === "inflow" ? "Inflow" : "Outflow"}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium italic">
                            {entry.description}
                          </TableCell>
                          <TableCell>
                            {entry.category && (
                              <Badge variant="outline">{entry.category}</Badge>
                            )}
                          </TableCell>
                          <TableCell
                            className={`text-right font-bold ${
                              entry.type === "inflow"
                                ? "text-green-600"
                                : "text-orange-600"
                            }`}
                          >
                            {entry.type === "inflow" ? "+" : "-"}
                            {formatCurrency(entry.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                      {futureProjections.length === 0 && (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="text-center text-muted-foreground"
                          >
                            No future projections available
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
