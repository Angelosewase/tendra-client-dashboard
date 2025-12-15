"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TenderTabProps } from "../tender/types";
import { Edit, TrendingUp, FileText, DollarSign, Loader2, Save } from "lucide-react";
import { formatCurrency } from "./utils";
import { toast } from "react-toastify";

interface CostBreakdown {
  category: string;
  amount: number;
  percentage: number;
}

interface BidFinancialOverviewProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

export function BidFinancialOverview({ tender, tenderId }: BidFinancialOverviewProps) {
  // Convex queries and mutations
  const bidFinancials = useQuery(
    api.financials.getBidFinancials,
    tenderId ? { tenderId } : "skip"
  );
  const upsertBidFinancials = useMutation(api.financials.upsertBidFinancials);
  const initializeFinancials = useMutation(api.financials.initializeFinancials);

  // Local state for editing
  const [bidAmount, setBidAmount] = useState(tender.value || 0);
  const [expectedProfitMargin, setExpectedProfitMargin] = useState(15);
  const [taxAmount, setTaxAmount] = useState(0);
  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown[]>([
    { category: "Materials", amount: bidAmount * 0.45, percentage: 45 },
    { category: "Labor", amount: bidAmount * 0.30, percentage: 30 },
    { category: "Overhead", amount: bidAmount * 0.15, percentage: 15 },
    { category: "Contingency", amount: bidAmount * 0.10, percentage: 10 },
  ]);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const currency = tender.currency || "USD";

  // Initialize financials if tenderId exists but no data
  useEffect(() => {
    if (tenderId && bidFinancials === null) {
      // Initialize with defaults
      initializeFinancials({ tenderId, userId: tender.id })
        .catch((error) => {
          console.error("Failed to initialize financials:", error);
        });
    }
  }, [tenderId, bidFinancials, initializeFinancials, tender.id]);

  // Sync local state with Convex data
  useEffect(() => {
    if (bidFinancials) {
      setBidAmount(bidFinancials.bidAmount);
      setExpectedProfitMargin(bidFinancials.expectedProfitMargin);
      setTaxAmount(bidFinancials.taxAmount);
      setCostBreakdown(bidFinancials.costBreakdown);
    }
  }, [bidFinancials]);

  const calculateExpectedProfit = () => {
    const totalCost = costBreakdown.reduce((sum, item) => sum + item.amount, 0);
    return bidAmount - totalCost - taxAmount;
  };

  const handleBidAmountChange = (value: number) => {
    setBidAmount(value);
    const totalPercentage = costBreakdown.reduce((sum, item) => sum + item.percentage, 0);
    if (totalPercentage > 0) {
      setCostBreakdown((prev) =>
        prev.map((item) => ({
          ...item,
          amount: (value * item.percentage) / totalPercentage,
        }))
      );
    }
  };

  const handleSave = async () => {
    if (!tenderId) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      await upsertBidFinancials({
        tenderId,
        userId: tender.id,
        bidAmount,
        expectedProfitMargin,
        taxAmount,
        costBreakdown,
      });
      toast.success("Bid financials saved successfully");
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save bid financials:", error);
      toast.error("Failed to save bid financials");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleEdit = () => {
    if (isEditing) {
      handleSave();
    } else {
      setIsEditing(true);
    }
  };

  const expectedProfit = calculateExpectedProfit();
  const expectedMargin = bidAmount > 0 ? (expectedProfit / bidAmount) * 100 : 0;

  // Loading state
  if (tenderId && bidFinancials === undefined) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Bid Amount Card */}
      <Card className="shadow-none border-none p-4 ">
        <CardHeader className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Bid Amount
              </CardTitle>
              <CardDescription>Final submitted contract price</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleEdit}
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : isEditing ? (
                <Save className="h-4 w-4 mr-2" />
              ) : (
                <Edit className="h-4 w-4 mr-2" />
              )}
              {isSaving ? "Saving..." : isEditing ? "Save" : "Edit"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="bidAmount">Bid Amount</Label>
                <Input
                  id="bidAmount"
                  type="number"
                  value={bidAmount}
                  onChange={(e) => handleBidAmountChange(Number(e.target.value))}
                  className="text-2xl font-bold mt-1"
                />
              </div>
            </div>
          ) : (
            <div className="text-3xl font-bold">{formatCurrency(bidAmount, currency)}</div>
          )}
        </CardContent>
      </Card>

      {/* Cost Breakdown */}
      <Card className="shadow-none border-none p-0 bg-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Cost Breakdown (Pre-submission)
          </CardTitle>
          <CardDescription>Shows how the bid was structured</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Percentage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {costBreakdown.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{item.category}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.amount, currency)}</TableCell>
                    <TableCell className="text-right">{item.percentage.toFixed(1)}%</TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold border-t-2">
                  <TableCell>Total Cost</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(
                      costBreakdown.reduce((sum, item) => sum + item.amount, 0),
                      currency
                    )}
                  </TableCell>
                  <TableCell className="text-right">100%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Expected Profit Margin */}
      <Card className="shadow-none border-none p-0 bg-transparent mt-16">
        <CardHeader className="p-0">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Expected Profit Margin
          </CardTitle>
          <CardDescription>Expected profit when bid was submitted</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Expected Profit</Label>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(expectedProfit, currency)}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Expected Margin (%)</Label>
              <div className="text-2xl font-bold">{expectedMargin.toFixed(1)}%</div>
            </div>
          </div>
          {isEditing && (
            <div className="mt-4">
              <Label htmlFor="expectedMargin">Target Profit Margin (%)</Label>
              <Input
                id="expectedMargin"
                type="number"
                value={expectedProfitMargin}
                onChange={(e) => setExpectedProfitMargin(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tax / VAT Components */}
      <Card className="shadow-none border-none p-0 bg-transparent ">
        <CardHeader className="p-0">
          <CardTitle className="p">Tax / VAT Components</CardTitle>
          <CardDescription>Submitted tax amounts</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isEditing ? (
            <div>
              <Label htmlFor="taxAmount">Tax/VAT Amount</Label>
              <Input
                id="taxAmount"
                type="number"
                value={taxAmount}
                onChange={(e) => setTaxAmount(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          ) : (
            <div className="text-2xl font-bold">{formatCurrency(taxAmount, currency)}</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
