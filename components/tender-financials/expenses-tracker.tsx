"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  TableProvider,
  TableHeader,
  TableHeaderGroup,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  type ColumnDef,
} from "@/components/kibo-ui/table";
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
import { SearchBar } from "@/components/projects/search-bar";
import { TenderTabProps } from "../tender/types";
import { Plus, Edit, Trash2, FileText, CheckCircle2, XCircle, Clock, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { formatCurrency, EXPENSE_CATEGORIES, PAYMENT_METHODS } from "./utils";
import { toast } from "react-toastify";

interface Expense {
  _id: Id<"expenses">;
  title: string;
  category: string;
  amount: number;
  vendor: string;
  paymentMethod: string;
  date: number;
  linkedResource?: string;
  linkedTask?: string;
  receiptLink?: string;
  approvalStatus: "pending" | "approved" | "rejected";
}

const approvalStatuses: Expense["approvalStatus"][] = ["pending", "approved", "rejected"];

interface ExpensesTrackerProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

export function ExpensesTracker({ tender, tenderId }: ExpensesTrackerProps) {
  // Convex queries and mutations
  const expensesData = useQuery(
    api.financials.getExpenses,
    tenderId ? { tenderId } : "skip"
  );
  const createExpense = useMutation(api.financials.createExpense);
  const updateExpense = useMutation(api.financials.updateExpense);
  const deleteExpenseMutation = useMutation(api.financials.deleteExpense);

  const [isEditExpenseOpen, setIsEditExpenseOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Partial<Expense> & { isNew?: boolean } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isSaving, setIsSaving] = useState(false);

  const currency = tender.currency || "USD";
  const categories = [...EXPENSE_CATEGORIES];

  // Transform Convex data to component format
  const expenses: Expense[] = useMemo(() => {
    if (!expensesData) return [];
    return expensesData.map((e) => ({
      _id: e._id,
      title: e.title,
      category: e.category,
      amount: e.amount,
      vendor: e.vendor,
      paymentMethod: e.paymentMethod,
      date: e.date,
      linkedResource: e.linkedResource,
      linkedTask: e.linkedTask,
      receiptLink: e.receiptLink,
      approvalStatus: e.approvalStatus,
    }));
  }, [expensesData]);

  const handleAddExpense = () => {
    setEditingExpense({
      isNew: true,
      title: "",
      category: categories[0],
      amount: 0,
      vendor: "",
      paymentMethod: PAYMENT_METHODS[0],
      date: Date.now(),
      approvalStatus: "pending",
    });
    setIsEditExpenseOpen(true);
  };

  const handleSaveExpense = async () => {
    if (!editingExpense || !tenderId) return;

    setIsSaving(true);
    try {
      if (editingExpense.isNew) {
        await createExpense({
          tenderId,
          userId: tender.id,
          title: editingExpense.title || "",
          category: editingExpense.category || categories[0],
          amount: editingExpense.amount || 0,
          vendor: editingExpense.vendor || "",
          paymentMethod: editingExpense.paymentMethod || PAYMENT_METHODS[0],
          date: editingExpense.date || Date.now(),
          linkedResource: editingExpense.linkedResource,
          linkedTask: editingExpense.linkedTask,
          receiptLink: editingExpense.receiptLink,
          approvalStatus: editingExpense.approvalStatus || "pending",
        });
        toast.success("Expense created successfully");
      } else if (editingExpense._id) {
        await updateExpense({
          id: editingExpense._id,
          title: editingExpense.title,
          category: editingExpense.category,
          amount: editingExpense.amount,
          vendor: editingExpense.vendor,
          paymentMethod: editingExpense.paymentMethod,
          date: editingExpense.date,
          linkedResource: editingExpense.linkedResource,
          linkedTask: editingExpense.linkedTask,
          receiptLink: editingExpense.receiptLink,
          approvalStatus: editingExpense.approvalStatus,
        });
        toast.success("Expense updated successfully");
      }
      setIsEditExpenseOpen(false);
      setEditingExpense(null);
    } catch (error) {
      console.error("Failed to save expense:", error);
      toast.error("Failed to save expense");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteExpense = async (id: Id<"expenses">) => {
    try {
      await deleteExpenseMutation({ id });
      toast.success("Expense deleted successfully");
    } catch (error) {
      console.error("Failed to delete expense:", error);
      toast.error("Failed to delete expense");
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense({ ...expense });
    setIsEditExpenseOpen(true);
  };

  const getStatusBadge = (status: Expense["approvalStatus"]) => {
    switch (status) {
      case "approved":
        return (
          <Badge variant="default" className="bg-green-500">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch =
      expense.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expense.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expense.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || expense.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || expense.approvalStatus === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const columns: ColumnDef<Expense>[] = [
    {
      accessorKey: "title",
      header: "Expense Title",
      cell: ({ row }) => <div className="font-medium">{row.original.title}</div>,
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => <Badge variant="outline">{row.original.category}</Badge>,
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <div className="text-right font-medium">{formatCurrency(row.original.amount, currency)}</div>
      ),
    },
    {
      accessorKey: "vendor",
      header: "Vendor / Supplier",
      cell: ({ row }) => <div>{row.original.vendor}</div>,
    },
    {
      accessorKey: "paymentMethod",
      header: "Payment Method",
      cell: ({ row }) => <div>{row.original.paymentMethod}</div>,
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => <div>{format(new Date(row.original.date), "MMM dd, yyyy")}</div>,
    },
    {
      accessorKey: "approvalStatus",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.approvalStatus),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2 justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditExpense(row.original)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteExpense(row.original._id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  // Loading state
  if (tenderId && expensesData === undefined) {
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
            <CardTitle className="text-sm font-medium text-muted-foreground -mb-5">
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold">{formatCurrency(totalExpenses, currency)}</div>
          </CardContent>
        </Card>
        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground -mb-5">
              Approved Expenses
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(
                expenses
                  .filter((e) => e.approvalStatus === "approved")
                  .reduce((sum, e) => sum + e.amount, 0),
                currency
              )}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-none border-none p-4 ">
          <CardHeader className="p-0">
            <CardTitle className="text-sm font-medium text-muted-foreground -mb-5">
              Pending Approval
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(
                expenses
                  .filter((e) => e.approvalStatus === "pending")
                  .reduce((sum, e) => sum + e.amount, 0),
                currency
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expenses Table */}
      <Card className="shadow-none border-none p-4 bg-transparent">
        <CardHeader className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Expenses Tracker (Actual)
              </CardTitle>
              <CardDescription>Track actual expenses and spending</CardDescription>
            </div>
            <Dialog open={isEditExpenseOpen} onOpenChange={setIsEditExpenseOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleAddExpense}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Expense
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingExpense?.isNew ? "Add Expense" : "Edit Expense"}
                  </DialogTitle>
                  <DialogDescription>
                    Record an actual expense with all relevant details
                  </DialogDescription>
                </DialogHeader>
                {editingExpense && (
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="expenseTitle">Expense Title *</Label>
                      <Input
                        id="expenseTitle"
                        value={editingExpense.title || ""}
                        onChange={(e) =>
                          setEditingExpense({
                            ...editingExpense,
                            title: e.target.value,
                          })
                        }
                        className="mt-1"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expenseCategory">Category *</Label>
                        <Select
                          value={editingExpense.category || categories[0]}
                          onValueChange={(value) =>
                            setEditingExpense({
                              ...editingExpense,
                              category: value,
                            })
                          }
                        >
                          <SelectTrigger className="mt-1 w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="expenseAmount">Amount *</Label>
                        <Input
                          id="expenseAmount"
                          type="number"
                          value={editingExpense.amount || 0}
                          onChange={(e) =>
                            setEditingExpense({
                              ...editingExpense,
                              amount: Number(e.target.value),
                            })
                          }
                          className="mt-1"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="expenseVendor">Vendor / Supplier *</Label>
                      <Input
                        id="expenseVendor"
                        value={editingExpense.vendor || ""}
                        onChange={(e) =>
                          setEditingExpense({
                            ...editingExpense,
                            vendor: e.target.value,
                          })
                        }
                        className="mt-1"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expensePaymentMethod">Payment Method *</Label>
                        <Select
                          value={editingExpense.paymentMethod || PAYMENT_METHODS[0]}
                          onValueChange={(value) =>
                            setEditingExpense({
                              ...editingExpense,
                              paymentMethod: value,
                            })
                          }
                        >
                          <SelectTrigger className="mt-1 w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PAYMENT_METHODS.map((method) => (
                              <SelectItem key={method} value={method}>
                                {method}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="expenseDate">Date *</Label>
                        <Input
                          id="expenseDate"
                          type="date"
                          value={editingExpense.date ? format(new Date(editingExpense.date), "yyyy-MM-dd") : ""}
                          onChange={(e) =>
                            setEditingExpense({
                              ...editingExpense,
                              date: new Date(e.target.value).getTime(),
                            })
                          }
                          className="mt-1"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expenseLinkedResource">Linked Resource/Task (Optional)</Label>
                        <Input
                          id="expenseLinkedResource"
                          value={editingExpense.linkedResource || editingExpense.linkedTask || ""}
                          onChange={(e) =>
                            setEditingExpense({
                              ...editingExpense,
                              linkedResource: e.target.value,
                              linkedTask: e.target.value,
                            })
                          }
                          className="mt-1"
                          placeholder="e.g., Resource #123 or Task #45"
                        />
                      </div>
                      <div>
                        <Label htmlFor="expenseReceiptLink">Receipt / Proof Link (Optional)</Label>
                        <Input
                          id="expenseReceiptLink"
                          value={editingExpense.receiptLink || ""}
                          onChange={(e) =>
                            setEditingExpense({
                              ...editingExpense,
                              receiptLink: e.target.value,
                            })
                          }
                          className="mt-1"
                          placeholder="/documents/receipt.pdf"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="expenseApprovalStatus">Approval Status</Label>
                      <Select
                        value={editingExpense.approvalStatus || "pending"}
                        onValueChange={(value: Expense["approvalStatus"]) =>
                          setEditingExpense({
                            ...editingExpense,
                            approvalStatus: value,
                          })
                        }
                      >
                        <SelectTrigger className="mt-1 w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {approvalStatuses.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsEditExpenseOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveExpense} disabled={isSaving}>
                    {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {isSaving ? "Saving..." : "Save Expense"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <SearchBar
                  placeholder="Search expenses..."
                  value={searchQuery}
                  onChange={setSearchQuery}
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {approvalStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {filteredExpenses.length > 0 ? (
              <TableProvider columns={columns} data={filteredExpenses}>
                <TableHeader>
                  {({ headerGroup }) => (
                    <TableHeaderGroup headerGroup={headerGroup}>
                      {({ header }) => <TableHead header={header} />}
                    </TableHeaderGroup>
                  )}
                </TableHeader>
                <TableBody>
                  {({ row }) => (
                    <TableRow row={row}>
                      {({ cell }) => <TableCell cell={cell} />}
                    </TableRow>
                  )}
                </TableBody>
              </TableProvider>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No expenses found. Add one to get started.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
