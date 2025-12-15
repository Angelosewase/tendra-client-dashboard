"use client";

import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { TenderTabProps } from "../tender/types";
import { Edit, Save, Plus, Trash2, Calculator, Loader2 } from "lucide-react";
import { formatCurrency, EXPENSE_CATEGORIES } from "./utils";
import { toast } from "react-toastify";

interface BudgetCategory {
  _id: Id<"budgetCategories">;
  category: string;
  plannedAmount: number;
  spentAmount?: number;
}

interface BudgetPlanProps extends TenderTabProps {
  tenderId?: Id<"tenders">;
}

export function BudgetPlan({ tender, tenderId }: BudgetPlanProps) {
  // Convex queries and mutations
  const budgetSettingsData = useQuery(
    api.financials.getBudgetSettings,
    tenderId ? { tenderId } : "skip"
  );
  const budgetCategoriesData = useQuery(
    api.financials.getBudgetCategories,
    tenderId ? { tenderId } : "skip"
  );
  const upsertBudgetSettings = useMutation(api.financials.upsertBudgetSettings);
  const createBudgetCategory = useMutation(api.financials.createBudgetCategory);
  const updateBudgetCategoryMutation = useMutation(api.financials.updateBudgetCategory);
  const deleteBudgetCategoryMutation = useMutation(api.financials.deleteBudgetCategory);
  const initializeFinancials = useMutation(api.financials.initializeFinancials);

  // Local state for editing
  const [totalPlannedCost, setTotalPlannedCost] = useState(tender.value * 0.85 || 0);
  const [contingencyReserve, setContingencyReserve] = useState(tender.value * 0.10 || 0);
  const [costVarianceTarget, setCostVarianceTarget] = useState(5);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const currency = tender.currency || "USD";

  // Initialize financials if tenderId exists but no data
  useEffect(() => {
    if (tenderId && budgetSettingsData === null) {
      initializeFinancials({ tenderId, userId: tender.id })
        .catch((error) => {
          console.error("Failed to initialize financials:", error);
        });
    }
  }, [tenderId, budgetSettingsData, initializeFinancials, tender.id]);

  // Sync local state with Convex data
  useEffect(() => {
    if (budgetSettingsData) {
      setTotalPlannedCost(budgetSettingsData.totalPlannedCost);
      setContingencyReserve(budgetSettingsData.contingencyReserve);
      setCostVarianceTarget(budgetSettingsData.costVarianceTarget);
    }
  }, [budgetSettingsData]);

  // Transform Convex data to component format
  const budgetCategories: BudgetCategory[] = useMemo(() => {
    if (!budgetCategoriesData) return [];
    return budgetCategoriesData.map((c) => ({
      _id: c._id,
      category: c.category,
      plannedAmount: c.plannedAmount,
      spentAmount: c.spentAmount,
    }));
  }, [budgetCategoriesData]);

  const handleSaveSettings = async () => {
    if (!tenderId) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      await upsertBudgetSettings({
        tenderId,
        userId: tender.id,
        totalPlannedCost,
        contingencyReserve,
        costVarianceTarget,
      });
      toast.success("Budget settings saved successfully");
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save budget settings:", error);
      toast.error("Failed to save budget settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleEdit = () => {
    if (isEditing) {
      handleSaveSettings();
    } else {
      setIsEditing(true);
    }
  };

  const handleAddCategory = async () => {
    if (!tenderId) return;

    try {
      // Get unused categories
      const usedCategories = budgetCategories.map((c) => c.category);
      const availableCategories = EXPENSE_CATEGORIES.filter((c) => !usedCategories.includes(c));
      
      if (availableCategories.length === 0) {
        toast.warning("All categories have been added");
        return;
      }

      await createBudgetCategory({
        tenderId,
        userId: tender.id,
        category: availableCategories[0],
        plannedAmount: 0,
      });
      toast.success("Category added successfully");
    } catch (error) {
      console.error("Failed to add category:", error);
      toast.error("Failed to add category");
    }
  };

  const handleUpdateCategory = async (id: Id<"budgetCategories">, plannedAmount: number) => {
    try {
      await updateBudgetCategoryMutation({
        id,
        plannedAmount,
      });
    } catch (error) {
      console.error("Failed to update category:", error);
      toast.error("Failed to update category");
    }
  };

  const handleDeleteCategory = async (id: Id<"budgetCategories">) => {
    try {
      await deleteBudgetCategoryMutation({ id });
      toast.success("Category deleted successfully");
    } catch (error) {
      console.error("Failed to delete category:", error);
      toast.error("Failed to delete category");
    }
  };

  const totalBudgeted = budgetCategories.reduce((sum, cat) => sum + cat.plannedAmount, 0);
  const totalSpent = budgetCategories.reduce((sum, cat) => sum + (cat.spentAmount || 0), 0);
  const budgetRemaining = totalPlannedCost - totalBudgeted;

  // Loading state
  if (tenderId && (budgetSettingsData === undefined || budgetCategoriesData === undefined)) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Budget Overview */}
      <Card className="shadow-none border-none p-4">
        <CardHeader className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Budget Plan (Pre-Execution)
              </CardTitle>
              <CardDescription>Total planned cost and category budgets</CardDescription>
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
        <CardContent className="p-0 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Total Planned Cost</Label>
              {isEditing ? (
                <Input
                  type="number"
                  value={totalPlannedCost}
                  onChange={(e) => setTotalPlannedCost(Number(e.target.value))}
                />
              ) : (
                <div className="text-2xl font-bold">{formatCurrency(totalPlannedCost, currency)}</div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Contingency Reserve</Label>
              {isEditing ? (
                <Input
                  type="number"
                  value={contingencyReserve}
                  onChange={(e) => setContingencyReserve(Number(e.target.value))}
                />
              ) : (
                <div className="text-2xl font-bold text-orange-600">{formatCurrency(contingencyReserve, currency)}</div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Cost Variance Target (%)</Label>
              {isEditing ? (
                <Input
                  type="number"
                  value={costVarianceTarget}
                  onChange={(e) => setCostVarianceTarget(Number(e.target.value))}
                />
              ) : (
                <div className="text-2xl font-bold">±{costVarianceTarget}%</div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Budget Allocation by Category */}
      <Card className="shadow-none border-none p-0 bg-transparent">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Budget Allocation by Category</CardTitle>
            <Button variant="outline" size="sm" onClick={handleAddCategory}>
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </div>
          <CardDescription>
            Remaining budget to allocate: {formatCurrency(budgetRemaining, currency)}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Planned Amount</TableHead>
                <TableHead className="text-right">Spent</TableHead>
                <TableHead className="text-right">Remaining</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {budgetCategories.map((cat) => {
                const spent = cat.spentAmount || 0;
                const remaining = cat.plannedAmount - spent;
                const progress = cat.plannedAmount > 0 ? (spent / cat.plannedAmount) * 100 : 0;

                return (
                  <TableRow key={cat._id}>
                    <TableCell className="font-medium">{cat.category}</TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        value={cat.plannedAmount}
                        onChange={(e) => handleUpdateCategory(cat._id, Number(e.target.value))}
                        className="w-32 text-right ml-auto"
                      />
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatCurrency(spent, currency)}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={remaining < 0 ? "text-red-600" : "text-green-600"}>
                        {formatCurrency(remaining, currency)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress
                          value={Math.min(progress, 100)}
                          className={`h-2 w-24 ${progress > 100 ? "[&>div]:bg-red-500" : ""}`}
                        />
                        <span className="text-sm text-muted-foreground">{progress.toFixed(0)}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCategory(cat._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {budgetCategories.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No budget categories found. Add one to get started.
                  </TableCell>
                </TableRow>
              )}
              {budgetCategories.length > 0 && (
                <TableRow className="font-bold border-t-2">
                  <TableCell>Total</TableCell>
                  <TableCell className="text-right">{formatCurrency(totalBudgeted, currency)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(totalSpent, currency)}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(totalBudgeted - totalSpent, currency)}
                  </TableCell>
                  <TableCell colSpan={2}></TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
