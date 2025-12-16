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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { TenderTabProps } from "../tender/types";
import { Plus, ArrowUpRight, ArrowDownLeft, Calendar, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { formatCurrency, EXPENSE_CATEGORIES } from "./utils";
import { toast } from "react-toastify";

interface CashFlowEntry {
  _id: Id<"cashFlowEntries">;
  date: number;
  type: "inflow" | "outflow";
  description: string;
  amount: number;
  category?: string;
  linkedExpenseId?: Id<"expenses">;
  linkedPaymentId?: Id<"paymentMilestones">;
}

interface CashFlowTimelineProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

export function CashFlowTimeline({ tender, tenderId }: CashFlowTimelineProps) {
  // Convex queries and mutations
  const cashFlowData = useQuery(
    api.financials.getCashFlowEntries,
    tenderId ? { tenderId } : "skip"
  );
  const createCashFlowEntry = useMutation(api.financials.createCashFlowEntry);
  const deleteCashFlowMutation = useMutation(api.financials.deleteCashFlowEntry);

  const [isAddEntryOpen, setIsAddEntryOpen] = useState(false);
  const [newEntry, setNewEntry] = useState<Partial<CashFlowEntry>>({
    type: "inflow",
    date: Date.now(),
    description: "",
    amount: 0,
    category: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  const currency = tender.currency || "USD";

  // Transform Convex data to component format
  const cashFlowEntries: CashFlowEntry[] = useMemo(() => {
    if (!cashFlowData) return [];
    return cashFlowData.map((e) => ({
      _id: e._id,
      date: e.date,
      type: e.type,
      description: e.description,
      amount: e.amount,
      category: e.category,
      linkedExpenseId: e.linkedExpenseId,
      linkedPaymentId: e.linkedPaymentId,
    }));
  }, [cashFlowData]);

  // Calculate running balance
  const entriesWithBalance = useMemo(() => {
    let runningBalance = 0;
    return cashFlowEntries.map((entry) => {
      if (entry.type === "inflow") {
        runningBalance += entry.amount;
      } else {
        runningBalance -= entry.amount;
      }
      return { ...entry, runningBalance };
    });
  }, [cashFlowEntries]);

  const handleAddEntry = async () => {
    if (!tenderId || !newEntry.description || !newEntry.amount) {
      toast.warning("Please fill in all required fields");
      return;
    }

    setIsSaving(true);
    try {
      await createCashFlowEntry({
        tenderId,
        userId: tender.id,
        date: newEntry.date || Date.now(),
        type: newEntry.type as "inflow" | "outflow",
        description: newEntry.description,
        amount: newEntry.amount,
        category: newEntry.category || undefined,
      });
      toast.success("Cash flow entry added successfully");
      setIsAddEntryOpen(false);
      setNewEntry({
        type: "inflow",
        date: Date.now(),
        description: "",
        amount: 0,
        category: "",
      });
    } catch (error) {
      console.error("Failed to add cash flow entry:", error);
      toast.error("Failed to add cash flow entry");
    } finally {
      setIsSaving(false);
    }
  };

  const totalInflow = cashFlowEntries
    .filter((e) => e.type === "inflow")
    .reduce((sum, e) => sum + e.amount, 0);
  const totalOutflow = cashFlowEntries
    .filter((e) => e.type === "outflow")
    .reduce((sum, e) => sum + e.amount, 0);
  const netCashFlow = totalInflow - totalOutflow;

  // Loading state
  if (tenderId && cashFlowData === undefined) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <ArrowDownLeft className="h-4 w-4 text-green-600" />
              Total Inflow
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalInflow, currency)}</div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <ArrowUpRight className="h-4 w-4 text-red-600" />
              Total Outflow
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-red-600">{formatCurrency(totalOutflow, currency)}</div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-none p-4">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 -mb-5">
              <Calendar className="h-4 w-4" />
              Net Cash Flow
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className={`text-2xl font-bold ${netCashFlow >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(netCashFlow, currency)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cash Flow Timeline Table */}
      <Card className="shadow-none border-none p-0 bg-transparent">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Cash Flow Timeline
              </CardTitle>
              <CardDescription>Inflow and outflow tracking over time</CardDescription>
            </div>
            <Dialog open={isAddEntryOpen} onOpenChange={setIsAddEntryOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Entry
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add Cash Flow Entry</DialogTitle>
                  <DialogDescription>
                    Record a manual cash flow entry
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="entryType">Type *</Label>
                      <Select
                        value={newEntry.type}
                        onValueChange={(value: "inflow" | "outflow") =>
                          setNewEntry({ ...newEntry, type: value })
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="inflow">Inflow</SelectItem>
                          <SelectItem value="outflow">Outflow</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="entryDate">Date *</Label>
                      <Input
                        id="entryDate"
                        type="date"
                        value={newEntry.date ? format(new Date(newEntry.date), "yyyy-MM-dd") : ""}
                        onChange={(e) =>
                          setNewEntry({ ...newEntry, date: new Date(e.target.value).getTime() })
                        }
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="entryDescription">Description *</Label>
                    <Input
                      id="entryDescription"
                      value={newEntry.description || ""}
                      onChange={(e) =>
                        setNewEntry({ ...newEntry, description: e.target.value })
                      }
                      className="mt-1"
                      placeholder="e.g., Client Payment - Milestone 1"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="entryAmount">Amount *</Label>
                      <Input
                        id="entryAmount"
                        type="number"
                        value={newEntry.amount || 0}
                        onChange={(e) =>
                          setNewEntry({ ...newEntry, amount: Number(e.target.value) })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="entryCategory">Category</Label>
                      <Select
                        value={newEntry.category || ""}
                        onValueChange={(value) =>
                          setNewEntry({ ...newEntry, category: value })
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">No Category</SelectItem>
                          <SelectItem value="Payment">Payment</SelectItem>
                          {EXPENSE_CATEGORIES.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddEntryOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddEntry} disabled={isSaving}>
                    {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {isSaving ? "Saving..." : "Add Entry"}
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
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Running Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entriesWithBalance.map((entry) => (
                <TableRow key={entry._id}>
                  <TableCell>{format(new Date(entry.date), "MMM dd, yyyy")}</TableCell>
                  <TableCell className="font-medium">
                    {entry.description}
                    {(entry.linkedExpenseId || entry.linkedPaymentId) && (
                      <Badge variant="outline" className="ml-2 text-xs">
                        Linked
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {entry.category ? (
                      <Badge variant="outline">{entry.category}</Badge>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>
                    {entry.type === "inflow" ? (
                      <Badge variant="default" className="bg-green-500">
                        <ArrowDownLeft className="h-3 w-3 mr-1" />
                        Inflow
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <ArrowUpRight className="h-3 w-3 mr-1" />
                        Outflow
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={entry.type === "inflow" ? "text-green-600" : "text-red-600"}>
                      {entry.type === "inflow" ? "+" : "-"}
                      {formatCurrency(entry.amount, currency)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    <span className={entry.runningBalance >= 0 ? "text-green-600" : "text-red-600"}>
                      {formatCurrency(entry.runningBalance, currency)}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
              {entriesWithBalance.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No cash flow entries found. Entries will appear here when you add expenses or payments.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
