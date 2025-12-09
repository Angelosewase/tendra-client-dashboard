"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { TenderTabProps } from "../tender/types";
import { Plus, Edit, TrendingUp, FileText, Calendar, DollarSign } from "lucide-react";
import { format } from "date-fns";

interface CostBreakdown {
  category: string;
  amount: number;
  percentage: number;
}

interface PaymentMilestone {
  id: string;
  milestone: string;
  amount: number;
  date: string;
  status: "pending" | "completed";
}

export function BidFinancialOverview({ tender }: TenderTabProps) {
  const [bidAmount, setBidAmount] = useState(tender.value || 0);
  const [expectedProfitMargin, setExpectedProfitMargin] = useState(15);
  const [taxAmount, setTaxAmount] = useState(0);
  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown[]>([
    { category: "Materials", amount: bidAmount * 0.45, percentage: 45 },
    { category: "Labor", amount: bidAmount * 0.30, percentage: 30 },
    { category: "Overhead", amount: bidAmount * 0.15, percentage: 15 },
    { category: "Contingency", amount: bidAmount * 0.10, percentage: 10 },
  ]);
  const [paymentSchedule, setPaymentSchedule] = useState<PaymentMilestone[]>([
    {
      id: "1",
      milestone: "Initial Payment",
      amount: bidAmount * 0.30,
      date: new Date().toISOString().split("T")[0],
      status: "pending",
    },
    {
      id: "2",
      milestone: "Mid-Project Payment",
      amount: bidAmount * 0.40,
      date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "pending",
    },
    {
      id: "3",
      milestone: "Final Payment",
      amount: bidAmount * 0.30,
      date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "pending",
    },
  ]);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditMilestoneOpen, setIsEditMilestoneOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<PaymentMilestone | null>(null);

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

  const handleAddMilestone = () => {
    const newMilestone: PaymentMilestone = {
      id: Date.now().toString(),
      milestone: "New Milestone",
      amount: 0,
      date: new Date().toISOString().split("T")[0],
      status: "pending",
    };
    setEditingMilestone(newMilestone);
    setIsEditMilestoneOpen(true);
  };

  const handleSaveMilestone = () => {
    if (editingMilestone) {
      if (paymentSchedule.find((m) => m.id === editingMilestone.id)) {
        setPaymentSchedule((prev) =>
          prev.map((m) => (m.id === editingMilestone.id ? editingMilestone : m))
        );
      } else {
        setPaymentSchedule((prev) => [...prev, editingMilestone]);
      }
    }
    setIsEditMilestoneOpen(false);
    setEditingMilestone(null);
  };

  const handleEditMilestone = (milestone: PaymentMilestone) => {
    setEditingMilestone({ ...milestone });
    setIsEditMilestoneOpen(true);
  };

  const expectedProfit = calculateExpectedProfit();
  const expectedMargin = bidAmount > 0 ? (expectedProfit / bidAmount) * 100 : 0;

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
              onClick={() => setIsEditing(!isEditing)}
            >
              <Edit className="h-4 w-4 mr-2" />
              {isEditing ? "Save" : "Edit"}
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
            <div className="text-3xl font-bold">{formatCurrency(bidAmount)}</div>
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
                    <TableCell className="text-right">{formatCurrency(item.amount)}</TableCell>
                    <TableCell className="text-right">{item.percentage.toFixed(1)}%</TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold border-t-2">
                  <TableCell>Total Cost</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(
                      costBreakdown.reduce((sum, item) => sum + item.amount, 0)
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
          <CardDescription>Expected profit when bid was submitted          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Expected Profit</Label>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(expectedProfit)}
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
            <div className="text-2xl font-bold">{formatCurrency(taxAmount)}</div>
          )}
        </CardContent>
      </Card>

      {/* Payment Schedule */}
      <Card className="shadow-none border-none p-0 bg-transparent mt-16">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Payment Schedule
              </CardTitle>
              <CardDescription>Contracted payment milestones, amounts & dates</CardDescription>
            </div>
            <Dialog open={isEditMilestoneOpen} onOpenChange={setIsEditMilestoneOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" onClick={handleAddMilestone}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Milestone
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingMilestone?.id && paymentSchedule.find((m) => m.id === editingMilestone.id)
                      ? "Edit Milestone"
                      : "Add Milestone"}
                  </DialogTitle>
                  <DialogDescription>
                    Set up a payment milestone with amount and expected date
                  </DialogDescription>
                </DialogHeader>
                {editingMilestone && (
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="milestoneName">Milestone Name</Label>
                      <Input
                        id="milestoneName"
                        value={editingMilestone.milestone}
                        onChange={(e) =>
                          setEditingMilestone({
                            ...editingMilestone,
                            milestone: e.target.value,
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="milestoneAmount">Amount</Label>
                      <Input
                        id="milestoneAmount"
                        type="number"
                        value={editingMilestone.amount}
                        onChange={(e) =>
                          setEditingMilestone({
                            ...editingMilestone,
                            amount: Number(e.target.value),
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="milestoneDate">Expected Date</Label>
                      <Input
                        id="milestoneDate"
                        type="date"
                        value={editingMilestone.date}
                        onChange={(e) =>
                          setEditingMilestone({
                            ...editingMilestone,
                            date: e.target.value,
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsEditMilestoneOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveMilestone}>Save</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Milestone</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Expected Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paymentSchedule.map((milestone) => (
                <TableRow key={milestone.id}>
                  <TableCell className="font-medium">{milestone.milestone}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(milestone.amount)}
                  </TableCell>
                  <TableCell>{format(new Date(milestone.date), "MMM dd, yyyy")}</TableCell>
                  <TableCell>
                    <Badge variant={milestone.status === "completed" ? "default" : "secondary"}>
                      {milestone.status === "completed" ? "Completed" : "Pending"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditMilestone(milestone)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold border-t-2">
                <TableCell>Total</TableCell>
                <TableCell className="text-right">
                  {formatCurrency(
                    paymentSchedule.reduce((sum, m) => sum + m.amount, 0)
                  )}
                </TableCell>
                <TableCell colSpan={3}></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

