"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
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
import { Plus, Edit, CheckCircle2, Clock, AlertTriangle, DollarSign, Calendar, Loader2 } from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";
import { formatCurrency } from "./utils";
import { toast } from "react-toastify";

interface PaymentMilestone {
  _id: Id<"paymentMilestones">;
  milestone: string;
  amountExpected: number;
  amountReceived: number;
  dateExpected: number;
  dateReceived?: number;
  receiptLink?: string;
  status: "pending" | "partial" | "completed" | "overdue";
}

interface PaymentStatusProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

export function PaymentStatus({ tender, tenderId }: PaymentStatusProps) {
  // Convex queries and mutations
  const paymentsData = useQuery(
    api.financials.getPaymentMilestones,
    tenderId ? { tenderId } : "skip"
  );
  const createPaymentMilestone = useMutation(api.financials.createPaymentMilestone);
  const updatePaymentMilestone = useMutation(api.financials.updatePaymentMilestone);
  const deletePaymentMutation = useMutation(api.financials.deletePaymentMilestone);

  const [isEditPaymentOpen, setIsEditPaymentOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Partial<PaymentMilestone> & { isNew?: boolean } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const currency = tender.currency || "USD";

  // Transform Convex data to component format
  const payments: PaymentMilestone[] = useMemo(() => {
    if (!paymentsData) return [];
    return paymentsData.map((p) => ({
      _id: p._id,
      milestone: p.milestone,
      amountExpected: p.amountExpected,
      amountReceived: p.amountReceived,
      dateExpected: p.dateExpected,
      dateReceived: p.dateReceived,
      receiptLink: p.receiptLink,
      status: p.status,
    }));
  }, [paymentsData]);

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
    setEditingPayment({
      isNew: true,
      milestone: "New Payment Milestone",
      amountExpected: 0,
      amountReceived: 0,
      dateExpected: Date.now(),
      status: "pending",
    });
    setIsEditPaymentOpen(true);
  };

  const handleSavePayment = async () => {
    if (!editingPayment || !tenderId) return;

    setIsSaving(true);
    try {
      // Determine status based on amounts
      let status: PaymentMilestone["status"] = editingPayment.status || "pending";
      const amountReceived = editingPayment.amountReceived || 0;
      const amountExpected = editingPayment.amountExpected || 0;
      const dateExpected = editingPayment.dateExpected || Date.now();

      if (amountReceived >= amountExpected) {
        status = "completed";
      } else if (amountReceived > 0) {
        status = "partial";
      } else if (isPast(new Date(dateExpected)) && amountReceived === 0) {
        status = "overdue";
      } else {
        status = "pending";
      }

      if (editingPayment.isNew) {
        await createPaymentMilestone({
          tenderId,
          userId: tender.id,
          milestone: editingPayment.milestone || "New Milestone",
          amountExpected,
          amountReceived,
          dateExpected,
          dateReceived: editingPayment.dateReceived,
          receiptLink: editingPayment.receiptLink,
          status,
        });
        toast.success("Payment milestone created successfully");
      } else if (editingPayment._id) {
        await updatePaymentMilestone({
          id: editingPayment._id,
          milestone: editingPayment.milestone,
          amountExpected: editingPayment.amountExpected,
          amountReceived: editingPayment.amountReceived,
          dateExpected: editingPayment.dateExpected,
          dateReceived: editingPayment.dateReceived,
          receiptLink: editingPayment.receiptLink,
          status,
        });
        toast.success("Payment milestone updated successfully");
      }
      setIsEditPaymentOpen(false);
      setEditingPayment(null);
    } catch (error) {
      console.error("Failed to save payment milestone:", error);
      toast.error("Failed to save payment milestone");
    } finally {
      setIsSaving(false);
    }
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

  // Loading state
  if (tenderId && paymentsData === undefined) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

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
            <div className="text-2xl font-bold">{formatCurrency(totalExpected, currency)}</div>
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
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalReceived, currency)}</div>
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
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(totalOutstanding, currency)}</div>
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
              overduePayments.reduce((sum, p) => sum + calculateOutstanding(p), 0),
              currency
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
                    {editingPayment?.isNew ? "Add Payment Milestone" : "Edit Payment Milestone"}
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
                        value={editingPayment.milestone || ""}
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
                          value={editingPayment.amountExpected || 0}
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
                          value={editingPayment.amountReceived || 0}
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
                          value={editingPayment.dateExpected ? format(new Date(editingPayment.dateExpected), "yyyy-MM-dd") : ""}
                          onChange={(e) =>
                            setEditingPayment({
                              ...editingPayment,
                              dateExpected: new Date(e.target.value).getTime(),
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
                          value={editingPayment.dateReceived ? format(new Date(editingPayment.dateReceived), "yyyy-MM-dd") : ""}
                          onChange={(e) =>
                            setEditingPayment({
                              ...editingPayment,
                              dateReceived: e.target.value ? new Date(e.target.value).getTime() : undefined,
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
                  <Button onClick={handleSavePayment} disabled={isSaving}>
                    {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {isSaving ? "Saving..." : "Save Payment"}
                  </Button>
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
                  <TableRow key={payment._id}>
                    <TableCell className="font-medium">{payment.milestone}</TableCell>
                    <TableCell className="text-right">{formatCurrency(payment.amountExpected, currency)}</TableCell>
                    <TableCell className="text-right text-green-600">
                      {formatCurrency(payment.amountReceived, currency)}
                    </TableCell>
                    <TableCell className="text-right text-orange-600">
                      {formatCurrency(outstanding, currency)}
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
              {payments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    No payment milestones found. Add one to get started.
                  </TableCell>
                </TableRow>
              )}
              {payments.length > 0 && (
                <TableRow className="font-bold border-t-2">
                  <TableCell>Total</TableCell>
                  <TableCell className="text-right">{formatCurrency(totalExpected, currency)}</TableCell>
                  <TableCell className="text-right text-green-600">{formatCurrency(totalReceived, currency)}</TableCell>
                  <TableCell className="text-right text-orange-600">{formatCurrency(totalOutstanding, currency)}</TableCell>
                  <TableCell colSpan={5}></TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
