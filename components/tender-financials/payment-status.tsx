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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TenderTabProps } from "../tender/types";
import { Plus, Edit, CheckCircle2, Clock, AlertTriangle, DollarSign, Calendar } from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";

interface PaymentMilestone {
  id: string;
  milestone: string;
  amountExpected: number;
  amountReceived: number;
  dateExpected: string;
  dateReceived?: string;
  receiptLink?: string;
  status: "pending" | "partial" | "completed" | "overdue";
}

export function PaymentStatus({ tender }: TenderTabProps) {
  const [payments, setPayments] = useState<PaymentMilestone[]>([
    {
      id: "1",
      milestone: "Initial Payment",
      amountExpected: tender.value * 0.30 || 0,
      amountReceived: tender.value * 0.30 || 0,
      dateExpected: new Date(2024, 0, 15).toISOString().split("T")[0],
      dateReceived: new Date(2024, 0, 14).toISOString().split("T")[0],
      receiptLink: "/documents/payment-receipt-001.pdf",
      status: "completed",
    },
    {
      id: "2",
      milestone: "Mid-Project Payment",
      amountExpected: tender.value * 0.40 || 0,
      amountReceived: tender.value * 0.20 || 0,
      dateExpected: new Date(2024, 3, 15).toISOString().split("T")[0],
      dateReceived: new Date(2024, 3, 10).toISOString().split("T")[0],
      receiptLink: "/documents/payment-receipt-002.pdf",
      status: "partial",
    },
    {
      id: "3",
      milestone: "Final Payment",
      amountExpected: tender.value * 0.30 || 0,
      amountReceived: 0,
      dateExpected: new Date(2024, 6, 15).toISOString().split("T")[0],
      status: "pending",
    },
  ]);
  const [isEditPaymentOpen, setIsEditPaymentOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentMilestone | null>(null);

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

  const calculateOutstanding = (payment: PaymentMilestone) => {
    return payment.amountExpected - payment.amountReceived;
  };

  const calculatePaymentDelay = (payment: PaymentMilestone) => {
    if (payment.status === "completed" || payment.amountReceived >= payment.amountExpected) {
      return 0;
    }
    if (!payment.dateReceived && isPast(new Date(payment.dateExpected))) {
      return differenceInDays(new Date(), new Date(payment.dateExpected));
    }
    return 0;
  };

  const handleAddPayment = () => {
    const newPayment: PaymentMilestone = {
      id: Date.now().toString(),
      milestone: "New Payment Milestone",
      amountExpected: 0,
      amountReceived: 0,
      dateExpected: new Date().toISOString().split("T")[0],
      status: "pending",
    };
    setEditingPayment(newPayment);
    setIsEditPaymentOpen(true);
  };

  const handleSavePayment = () => {
    if (editingPayment) {
      const updatedPayment = { ...editingPayment };
      
      // Determine status based on amounts
      if (updatedPayment.amountReceived >= updatedPayment.amountExpected) {
        updatedPayment.status = "completed";
      } else if (updatedPayment.amountReceived > 0) {
        updatedPayment.status = "partial";
      } else if (isPast(new Date(updatedPayment.dateExpected)) && updatedPayment.amountReceived === 0) {
        updatedPayment.status = "overdue";
      } else {
        updatedPayment.status = "pending";
      }

      if (payments.find((p) => p.id === updatedPayment.id)) {
        setPayments((prev) =>
          prev.map((p) => (p.id === updatedPayment.id ? updatedPayment : p))
        );
      } else {
        setPayments((prev) => [...prev, updatedPayment]);
      }
    }
    setIsEditPaymentOpen(false);
    setEditingPayment(null);
  };

  const handleEditPayment = (payment: PaymentMilestone) => {
    setEditingPayment({ ...payment });
    setIsEditPaymentOpen(true);
  };

  const getStatusBadge = (status: PaymentMilestone["status"]) => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-500">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      case "partial":
        return (
          <Badge variant="secondary" className="bg-yellow-500">
            <Clock className="h-3 w-3 mr-1" />
            Partial
          </Badge>
        );
      case "overdue":
        return (
          <Badge variant="destructive">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Overdue
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  const totalExpected = payments.reduce((sum, p) => sum + p.amountExpected, 0);
  const totalReceived = payments.reduce((sum, p) => sum + p.amountReceived, 0);
  const totalOutstanding = totalExpected - totalReceived;
  const overduePayments = payments.filter((p) => calculatePaymentDelay(p) > 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <DollarSign className="h-4 w-4" />
              Total Expected
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold">{formatCurrency(totalExpected)}</div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <CheckCircle2 className="h-4 w-4" />
              Total Received
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalReceived)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalExpected > 0 ? ((totalReceived / totalExpected) * 100).toFixed(1) : 0}% received
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <AlertTriangle className="h-4 w-4" />
              Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(totalOutstanding)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalExpected > 0 ? ((totalOutstanding / totalExpected) * 100).toFixed(1) : 0}% pending
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <Clock className="h-4 w-4" />
              Overdue
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-red-600">{overduePayments.length}</div>
            <p className="text-xs text-muted-foreground mt-1">payments overdue</p>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Alerts */}
      {overduePayments.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Overdue Payments Alert</AlertTitle>
          <AlertDescription>
            {overduePayments.length} payment{overduePayments.length > 1 ? "s" : ""} {overduePayments.length > 1 ? "are" : "is"} overdue. 
            Total outstanding: {formatCurrency(
              overduePayments.reduce((sum, p) => sum + calculateOutstanding(p), 0)
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Payment Milestones Table */}
      <Card className="shadow-none border-none p-0 bg-transparent">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Payment Status (Client → Contractor)
              </CardTitle>
              <CardDescription>Track client payments and outstanding balances</CardDescription>
            </div>
            <Dialog open={isEditPaymentOpen} onOpenChange={setIsEditPaymentOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleAddPayment}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Payment
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingPayment?.id && payments.find((p) => p.id === editingPayment.id)
                      ? "Edit Payment Milestone"
                      : "Add Payment Milestone"}
                  </DialogTitle>
                  <DialogDescription>
                    Record payment milestone details and received amounts
                  </DialogDescription>
                </DialogHeader>
                {editingPayment && (
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="paymentMilestone">Payment Milestone Name *</Label>
                      <Input
                        id="paymentMilestone"
                        value={editingPayment.milestone}
                        onChange={(e) =>
                          setEditingPayment({
                            ...editingPayment,
                            milestone: e.target.value,
                          })
                        }
                        className="mt-1"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="amountExpected">Amount Expected *</Label>
                        <Input
                          id="amountExpected"
                          type="number"
                          value={editingPayment.amountExpected}
                          onChange={(e) =>
                            setEditingPayment({
                              ...editingPayment,
                              amountExpected: Number(e.target.value),
                            })
                          }
                          className="mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="amountReceived">Amount Received</Label>
                        <Input
                          id="amountReceived"
                          type="number"
                          value={editingPayment.amountReceived}
                          onChange={(e) =>
                            setEditingPayment({
                              ...editingPayment,
                              amountReceived: Number(e.target.value),
                            })
                          }
                          className="mt-1"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="dateExpected">Expected Date *</Label>
                        <Input
                          id="dateExpected"
                          type="date"
                          value={editingPayment.dateExpected}
                          onChange={(e) =>
                            setEditingPayment({
                              ...editingPayment,
                              dateExpected: e.target.value,
                            })
                          }
                          className="mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="dateReceived">Date Received</Label>
                        <Input
                          id="dateReceived"
                          type="date"
                          value={editingPayment.dateReceived || ""}
                          onChange={(e) =>
                            setEditingPayment({
                              ...editingPayment,
                              dateReceived: e.target.value || undefined,
                            })
                          }
                          className="mt-1"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="receiptLink">Receipt / Proof Link (Optional)</Label>
                      <Input
                        id="receiptLink"
                        value={editingPayment.receiptLink || ""}
                        onChange={(e) =>
                          setEditingPayment({
                            ...editingPayment,
                            receiptLink: e.target.value || undefined,
                          })
                        }
                        className="mt-1"
                        placeholder="/documents/payment-receipt.pdf"
                      />
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsEditPaymentOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSavePayment}>Save Payment</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Payment Milestone</TableHead>
                <TableHead className="text-right">Expected</TableHead>
                <TableHead className="text-right">Received</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead>Expected Date</TableHead>
                <TableHead>Date Received</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Delay</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => {
                const outstanding = calculateOutstanding(payment);
                const delay = calculatePaymentDelay(payment);

                return (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">{payment.milestone}</TableCell>
                    <TableCell className="text-right">{formatCurrency(payment.amountExpected)}</TableCell>
                    <TableCell className="text-right text-green-600">
                      {formatCurrency(payment.amountReceived)}
                    </TableCell>
                    <TableCell className="text-right text-orange-600">
                      {formatCurrency(outstanding)}
                    </TableCell>
                    <TableCell>{format(new Date(payment.dateExpected), "MMM dd, yyyy")}</TableCell>
                    <TableCell>
                      {payment.dateReceived
                        ? format(new Date(payment.dateReceived), "MMM dd, yyyy")
                        : "—"}
                    </TableCell>
                    <TableCell>{getStatusBadge(payment.status)}</TableCell>
                    <TableCell>
                      {delay > 0 ? (
                        <Badge variant="destructive">
                          {delay} day{delay > 1 ? "s" : ""}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditPayment(payment)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="font-bold border-t-2">
                <TableCell>Total</TableCell>
                <TableCell className="text-right">{formatCurrency(totalExpected)}</TableCell>
                <TableCell className="text-right text-green-600">{formatCurrency(totalReceived)}</TableCell>
                <TableCell className="text-right text-orange-600">{formatCurrency(totalOutstanding)}</TableCell>
                <TableCell colSpan={5}></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

