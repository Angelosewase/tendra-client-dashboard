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
import { Progress } from "@/components/ui/progress";
import { TenderTabProps } from "../tender/types";
import { Plus, Edit, Trash2, Shield, TrendingDown, Calendar } from "lucide-react";
import { format } from "date-fns";

interface CategoryBudget {
  id: string;
  category: string;
  plannedAmount: number;
  spentAmount?: number;
}

interface CashOutflow {
  id: string;
  description: string;
  amount: number;
  expectedDate: string;
  category: string;
}

export function BudgetPlan({ tender }: TenderTabProps) {
  const [totalPlannedCost, setTotalPlannedCost] = useState(tender.value * 0.85 || 0);
  const [contingencyReserve, setContingencyReserve] = useState(totalPlannedCost * 0.10);
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>([
    { id: "1", category: "Labor", plannedAmount: totalPlannedCost * 0.30 },
    { id: "2", category: "Materials", plannedAmount: totalPlannedCost * 0.40 },
    { id: "3", category: "Logistics", plannedAmount: totalPlannedCost * 0.15 },
    { id: "4", category: "Subcontractors", plannedAmount: totalPlannedCost * 0.10 },
    { id: "5", category: "Miscellaneous", plannedAmount: totalPlannedCost * 0.05 },
  ]);
  const [cashOutflows, setCashOutflows] = useState<CashOutflow[]>([]);
  const [costVarianceTarget, setCostVarianceTarget] = useState(5);
  const [isEditCategoryOpen, setIsEditCategoryOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryBudget | null>(null);
  const [isEditOutflowOpen, setIsEditOutflowOpen] = useState(false);
  const [editingOutflow, setEditingOutflow] = useState<CashOutflow | null>(null);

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

  const totalBudget = categoryBudgets.reduce((sum, cat) => sum + cat.plannedAmount, 0) + contingencyReserve;

  const handleAddCategory = () => {
    const newCategory: CategoryBudget = {
      id: Date.now().toString(),
      category: "New Category",
      plannedAmount: 0,
    };
    setEditingCategory(newCategory);
    setIsEditCategoryOpen(true);
  };

  const handleSaveCategory = () => {
    if (editingCategory) {
      if (categoryBudgets.find((c) => c.id === editingCategory.id)) {
        setCategoryBudgets((prev) =>
          prev.map((c) => (c.id === editingCategory.id ? editingCategory : c))
        );
      } else {
        setCategoryBudgets((prev) => [...prev, editingCategory]);
      }
    }
    setIsEditCategoryOpen(false);
    setEditingCategory(null);
  };

  const handleDeleteCategory = (id: string) => {
    setCategoryBudgets((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddOutflow = () => {
    const newOutflow: CashOutflow = {
      id: Date.now().toString(),
      description: "New Outflow",
      amount: 0,
      expectedDate: new Date().toISOString().split("T")[0],
      category: categoryBudgets[0]?.category || "",
    };
    setEditingOutflow(newOutflow);
    setIsEditOutflowOpen(true);
  };

  const handleSaveOutflow = () => {
    if (editingOutflow) {
      if (cashOutflows.find((o) => o.id === editingOutflow.id)) {
        setCashOutflows((prev) =>
          prev.map((o) => (o.id === editingOutflow.id ? editingOutflow : o))
        );
      } else {
        setCashOutflows((prev) => [...prev, editingOutflow].sort((a, b) =>
          new Date(a.expectedDate).getTime() - new Date(b.expectedDate).getTime()
        ));
      }
    }
    setIsEditOutflowOpen(false);
    setEditingOutflow(null);
  };

  const handleDeleteOutflow = (id: string) => {
    setCashOutflows((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Total Planned Cost */}
      <Card className="shadow-none border-none p-4">
        <CardHeader className="p-0">
          <CardTitle>Total Planned Cost</CardTitle>
          <CardDescription>Total planned project cost</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-4">
            <div className="text-3xl font-bold">{formatCurrency(totalPlannedCost)}</div>
            <div>
              <Label htmlFor="totalCost">Update Planned Cost</Label>
              <Input
                id="totalCost"
                type="number"
                value={totalPlannedCost}
                onChange={(e) => setTotalPlannedCost(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Budgets */}
      <Card className="shadow-none border-none p-0 bg-transparent">
        <CardHeader className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Category Budgets</CardTitle>
              <CardDescription>Organizes planned spending by category</CardDescription>
            </div>
            <Dialog open={isEditCategoryOpen} onOpenChange={setIsEditCategoryOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" onClick={handleAddCategory}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingCategory?.id && categoryBudgets.find((c) => c.id === editingCategory.id)
                      ? "Edit Category"
                      : "Add Category"}
                  </DialogTitle>
                  <DialogDescription>
                    Set up a budget category with planned amount
                  </DialogDescription>
                </DialogHeader>
                {editingCategory && (
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="categoryName">Category Name</Label>
                      <Input
                        id="categoryName"
                        value={editingCategory.category}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            category: e.target.value,
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="categoryAmount">Planned Amount</Label>
                      <Input
                        id="categoryAmount"
                        type="number"
                        value={editingCategory.plannedAmount}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            plannedAmount: Number(e.target.value),
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsEditCategoryOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveCategory}>Save</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Planned Amount</TableHead>
                <TableHead className="text-right">Percentage</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categoryBudgets.map((category) => {
                const percentage = totalBudget > 0 ? (category.plannedAmount / totalBudget) * 100 : 0;
                const spentPercentage = category.spentAmount
                  ? (category.spentAmount / category.plannedAmount) * 100
                  : 0;

                return (
                  <TableRow key={category.id}>
                    <TableCell className="font-medium">{category.category}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(category.plannedAmount)}
                    </TableCell>
                    <TableCell className="text-right">{percentage.toFixed(1)}%</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingCategory(category);
                            setIsEditCategoryOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteCategory(category.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="font-bold border-t-2">
                <TableCell>Subtotal</TableCell>
                <TableCell className="text-right">
                  {formatCurrency(
                    categoryBudgets.reduce((sum, cat) => sum + cat.plannedAmount, 0)
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {((categoryBudgets.reduce((sum, cat) => sum + cat.plannedAmount, 0) / totalBudget) * 100).toFixed(1)}%
                </TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Contingency Reserve */}
      <Card className="shadow-none border-none p-4 bg-transparent">
        <CardHeader className="p-0">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Contingency Reserve
          </CardTitle>
          <CardDescription>Emergency buffer for risk management</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-4">
            <div className="text-2xl font-bold">{formatCurrency(contingencyReserve)}</div>
            <div>
              <Label htmlFor="contingency">Contingency Amount</Label>
              <Input
                id="contingency"
                type="number"
                value={contingencyReserve}
                onChange={(e) => setContingencyReserve(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              {totalBudget > 0
                ? `${((contingencyReserve / totalBudget) * 100).toFixed(1)}% of total budget`
                : ""}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Planned Cash Outflow Timeline */}
      <Card className="shadow-none border-none p-4 bg-transparent">
        <CardHeader className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Planned Cash Outflow Timeline
              </CardTitle>
              <CardDescription>When money is expected to go out</CardDescription>
            </div>
            <Dialog open={isEditOutflowOpen} onOpenChange={setIsEditOutflowOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" onClick={handleAddOutflow}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Outflow
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingOutflow?.id && cashOutflows.find((o) => o.id === editingOutflow.id)
                      ? "Edit Cash Outflow"
                      : "Add Cash Outflow"}
                  </DialogTitle>
                  <DialogDescription>
                    Plan when money will go out and for what purpose
                  </DialogDescription>
                </DialogHeader>
                {editingOutflow && (
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="outflowDescription">Description</Label>
                      <Input
                        id="outflowDescription"
                        value={editingOutflow.description}
                        onChange={(e) =>
                          setEditingOutflow({
                            ...editingOutflow,
                            description: e.target.value,
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="outflowAmount">Amount</Label>
                      <Input
                        id="outflowAmount"
                        type="number"
                        value={editingOutflow.amount}
                        onChange={(e) =>
                          setEditingOutflow({
                            ...editingOutflow,
                            amount: Number(e.target.value),
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="outflowDate">Expected Date</Label>
                      <Input
                        id="outflowDate"
                        type="date"
                        value={editingOutflow.expectedDate}
                        onChange={(e) =>
                          setEditingOutflow({
                            ...editingOutflow,
                            expectedDate: e.target.value,
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="outflowCategory">Category</Label>
                      <select
                        id="outflowCategory"
                        value={editingOutflow.category}
                        onChange={(e) =>
                          setEditingOutflow({
                            ...editingOutflow,
                            category: e.target.value,
                          })
                        }
                        className="mt-1 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {categoryBudgets.map((cat) => (
                          <option key={cat.id} value={cat.category}>
                            {cat.category}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsEditOutflowOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveOutflow}>Save</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {cashOutflows.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No planned cash outflows yet. Add one to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Expected Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cashOutflows.map((outflow) => (
                  <TableRow key={outflow.id}>
                    <TableCell className="font-medium">{outflow.description}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{outflow.category}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(outflow.amount)}
                    </TableCell>
                    <TableCell>{format(new Date(outflow.expectedDate), "MMM dd, yyyy")}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingOutflow(outflow);
                            setIsEditOutflowOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteOutflow(outflow.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Cost Variance Targets */}
      <Card className="shadow-none border-none p-4 bg-transparent">
        <CardHeader className="p-0">
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5" />
            Cost Variance Targets
          </CardTitle>
          <CardDescription>Acceptable overrun thresholds</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-4">
            <div>
              <Label htmlFor="varianceTarget">Acceptable Variance (%)</Label>
              <Input
                id="varianceTarget"
                type="number"
                value={costVarianceTarget}
                onChange={(e) => setCostVarianceTarget(Number(e.target.value))}
                className="mt-1"
              />
              <p className="text-sm text-muted-foreground mt-2">
                Spending beyond {costVarianceTarget}% of planned budget will trigger alerts
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

