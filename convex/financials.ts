import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// ===== VALIDATORS =====

const costBreakdownValidator = v.object({
  category: v.string(),
  amount: v.number(),
  percentage: v.number(),
});

const bidFinancialsReturnValidator = v.union(
  v.object({
    _id: v.id("tenderBidFinancials"),
    _creationTime: v.number(),
    tenderId: v.id("tenders"),
    userId: v.string(),
    bidAmount: v.number(),
    expectedProfitMargin: v.number(),
    taxAmount: v.number(),
    costBreakdown: v.array(costBreakdownValidator),
  }),
  v.null()
);

const budgetCategoryReturnValidator = v.object({
  _id: v.id("budgetCategories"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  category: v.string(),
  plannedAmount: v.number(),
  spentAmount: v.optional(v.number()),
});

const budgetSettingsReturnValidator = v.union(
  v.object({
    _id: v.id("budgetSettings"),
    _creationTime: v.number(),
    tenderId: v.id("tenders"),
    userId: v.string(),
    totalPlannedCost: v.number(),
    contingencyReserve: v.number(),
    costVarianceTarget: v.number(),
  }),
  v.null()
);

const expenseReturnValidator = v.object({
  _id: v.id("expenses"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  title: v.string(),
  category: v.string(),
  amount: v.number(),
  vendor: v.string(),
  paymentMethod: v.string(),
  date: v.number(),
  linkedResource: v.optional(v.string()),
  linkedTask: v.optional(v.string()),
  receiptLink: v.optional(v.string()),
  approvalStatus: v.union(
    v.literal("pending"),
    v.literal("approved"),
    v.literal("rejected")
  ),
});

const paymentMilestoneReturnValidator = v.object({
  _id: v.id("paymentMilestones"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  milestone: v.string(),
  amountExpected: v.number(),
  amountReceived: v.number(),
  dateExpected: v.number(),
  dateReceived: v.optional(v.number()),
  receiptLink: v.optional(v.string()),
  status: v.union(
    v.literal("pending"),
    v.literal("partial"),
    v.literal("completed"),
    v.literal("overdue")
  ),
});

const cashFlowEntryReturnValidator = v.object({
  _id: v.id("cashFlowEntries"),
  _creationTime: v.number(),
  tenderId: v.id("tenders"),
  userId: v.string(),
  date: v.number(),
  type: v.union(v.literal("inflow"), v.literal("outflow")),
  description: v.string(),
  amount: v.number(),
  category: v.optional(v.string()),
  linkedExpenseId: v.optional(v.id("expenses")),
  linkedPaymentId: v.optional(v.id("paymentMilestones")),
});

// ===== BID FINANCIALS =====

/**
 * Get bid financials for a tender
 */
export const getBidFinancials = query({
  args: { tenderId: v.id("tenders") },
  returns: bidFinancialsReturnValidator,
  handler: async (ctx, args) => {
    const bidFinancials = await ctx.db
      .query("tenderBidFinancials")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .first();
    return bidFinancials;
  },
});

/**
 * Create or update bid financials for a tender
 */
export const upsertBidFinancials = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    bidAmount: v.number(),
    expectedProfitMargin: v.number(),
    taxAmount: v.number(),
    costBreakdown: v.array(costBreakdownValidator),
  },
  returns: v.id("tenderBidFinancials"),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("tenderBidFinancials")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        bidAmount: args.bidAmount,
        expectedProfitMargin: args.expectedProfitMargin,
        taxAmount: args.taxAmount,
        costBreakdown: args.costBreakdown,
      });
      return existing._id;
    }

    return await ctx.db.insert("tenderBidFinancials", {
      tenderId: args.tenderId,
      userId: args.userId,
      bidAmount: args.bidAmount,
      expectedProfitMargin: args.expectedProfitMargin,
      taxAmount: args.taxAmount,
      costBreakdown: args.costBreakdown,
    });
  },
});

// ===== BUDGET CATEGORIES =====

/**
 * Get all budget categories for a tender
 */
export const getBudgetCategories = query({
  args: { tenderId: v.id("tenders") },
  returns: v.array(budgetCategoryReturnValidator),
  handler: async (ctx, args) => {
    const categories = await ctx.db
      .query("budgetCategories")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .collect();
    return categories;
  },
});

/**
 * Create a new budget category
 */
export const createBudgetCategory = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    category: v.string(),
    plannedAmount: v.number(),
  },
  returns: v.id("budgetCategories"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("budgetCategories", {
      tenderId: args.tenderId,
      userId: args.userId,
      category: args.category,
      plannedAmount: args.plannedAmount,
    });
  },
});

/**
 * Update a budget category
 */
export const updateBudgetCategory = mutation({
  args: {
    id: v.id("budgetCategories"),
    category: v.optional(v.string()),
    plannedAmount: v.optional(v.number()),
    spentAmount: v.optional(v.number()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );
    await ctx.db.patch(id, filteredUpdates);
    return null;
  },
});

/**
 * Delete a budget category
 */
export const deleteBudgetCategory = mutation({
  args: { id: v.id("budgetCategories") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return null;
  },
});

// ===== BUDGET SETTINGS =====

/**
 * Get budget settings for a tender
 */
export const getBudgetSettings = query({
  args: { tenderId: v.id("tenders") },
  returns: budgetSettingsReturnValidator,
  handler: async (ctx, args) => {
    const settings = await ctx.db
      .query("budgetSettings")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .first();
    return settings;
  },
});

/**
 * Create or update budget settings for a tender
 */
export const upsertBudgetSettings = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    totalPlannedCost: v.number(),
    contingencyReserve: v.number(),
    costVarianceTarget: v.number(),
  },
  returns: v.id("budgetSettings"),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("budgetSettings")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        totalPlannedCost: args.totalPlannedCost,
        contingencyReserve: args.contingencyReserve,
        costVarianceTarget: args.costVarianceTarget,
      });
      return existing._id;
    }

    return await ctx.db.insert("budgetSettings", {
      tenderId: args.tenderId,
      userId: args.userId,
      totalPlannedCost: args.totalPlannedCost,
      contingencyReserve: args.contingencyReserve,
      costVarianceTarget: args.costVarianceTarget,
    });
  },
});

// ===== EXPENSES =====

/**
 * Get all expenses for a tender
 */
export const getExpenses = query({
  args: { tenderId: v.id("tenders") },
  returns: v.array(expenseReturnValidator),
  handler: async (ctx, args) => {
    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .order("desc")
      .collect();
    return expenses;
  },
});

/**
 * Get expenses by category
 */
export const getExpensesByCategory = query({
  args: {
    tenderId: v.id("tenders"),
    category: v.string(),
  },
  returns: v.array(expenseReturnValidator),
  handler: async (ctx, args) => {
    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_tenderId_and_category", (q) =>
        q.eq("tenderId", args.tenderId).eq("category", args.category)
      )
      .order("desc")
      .collect();
    return expenses;
  },
});

/**
 * Get expenses by approval status
 */
export const getExpensesByStatus = query({
  args: {
    tenderId: v.id("tenders"),
    approvalStatus: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected")
    ),
  },
  returns: v.array(expenseReturnValidator),
  handler: async (ctx, args) => {
    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_tenderId_and_approvalStatus", (q) =>
        q.eq("tenderId", args.tenderId).eq("approvalStatus", args.approvalStatus)
      )
      .order("desc")
      .collect();
    return expenses;
  },
});

/**
 * Create a new expense
 */
export const createExpense = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    title: v.string(),
    category: v.string(),
    amount: v.number(),
    vendor: v.string(),
    paymentMethod: v.string(),
    date: v.number(),
    linkedResource: v.optional(v.string()),
    linkedTask: v.optional(v.string()),
    receiptLink: v.optional(v.string()),
    approvalStatus: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected")
    ),
  },
  returns: v.id("expenses"),
  handler: async (ctx, args) => {
    const expenseId = await ctx.db.insert("expenses", args);

    // Create corresponding cash flow entry (outflow)
    await ctx.db.insert("cashFlowEntries", {
      tenderId: args.tenderId,
      userId: args.userId,
      date: args.date,
      type: "outflow",
      description: args.title,
      amount: args.amount,
      category: args.category,
      linkedExpenseId: expenseId,
    });

    return expenseId;
  },
});

/**
 * Update an expense
 */
export const updateExpense = mutation({
  args: {
    id: v.id("expenses"),
    title: v.optional(v.string()),
    category: v.optional(v.string()),
    amount: v.optional(v.number()),
    vendor: v.optional(v.string()),
    paymentMethod: v.optional(v.string()),
    date: v.optional(v.number()),
    linkedResource: v.optional(v.string()),
    linkedTask: v.optional(v.string()),
    receiptLink: v.optional(v.string()),
    approvalStatus: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("approved"),
        v.literal("rejected")
      )
    ),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );
    await ctx.db.patch(id, filteredUpdates);

    // Update corresponding cash flow entry if amount or date changed
    if (updates.amount !== undefined || updates.date !== undefined || updates.title !== undefined) {
      const expense = await ctx.db.get(id);
      if (expense) {
        const cashFlowEntries = await ctx.db
          .query("cashFlowEntries")
          .withIndex("by_tenderId", (q) => q.eq("tenderId", expense.tenderId))
          .collect();

        const linkedEntry = cashFlowEntries.find(
          (entry) => entry.linkedExpenseId === id
        );

        if (linkedEntry) {
          await ctx.db.patch(linkedEntry._id, {
            amount: updates.amount ?? linkedEntry.amount,
            date: updates.date ?? linkedEntry.date,
            description: updates.title ?? linkedEntry.description,
            category: updates.category ?? linkedEntry.category,
          });
        }
      }
    }

    return null;
  },
});

/**
 * Delete an expense
 */
export const deleteExpense = mutation({
  args: { id: v.id("expenses") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const expense = await ctx.db.get(args.id);
    if (expense) {
      // Delete linked cash flow entry
      const cashFlowEntries = await ctx.db
        .query("cashFlowEntries")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", expense.tenderId))
        .collect();

      const linkedEntry = cashFlowEntries.find(
        (entry) => entry.linkedExpenseId === args.id
      );

      if (linkedEntry) {
        await ctx.db.delete(linkedEntry._id);
      }
    }

    await ctx.db.delete(args.id);
    return null;
  },
});

// ===== PAYMENT MILESTONES =====

/**
 * Get all payment milestones for a tender
 */
export const getPaymentMilestones = query({
  args: { tenderId: v.id("tenders") },
  returns: v.array(paymentMilestoneReturnValidator),
  handler: async (ctx, args) => {
    const milestones = await ctx.db
      .query("paymentMilestones")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .collect();
    return milestones;
  },
});

/**
 * Create a new payment milestone
 */
export const createPaymentMilestone = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    milestone: v.string(),
    amountExpected: v.number(),
    amountReceived: v.number(),
    dateExpected: v.number(),
    dateReceived: v.optional(v.number()),
    receiptLink: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("partial"),
      v.literal("completed"),
      v.literal("overdue")
    ),
  },
  returns: v.id("paymentMilestones"),
  handler: async (ctx, args) => {
    const milestoneId = await ctx.db.insert("paymentMilestones", args);

    // Create cash flow entry if there's a received amount
    if (args.amountReceived > 0) {
      await ctx.db.insert("cashFlowEntries", {
        tenderId: args.tenderId,
        userId: args.userId,
        date: args.dateReceived || args.dateExpected,
        type: "inflow",
        description: `${args.milestone} - Payment Received`,
        amount: args.amountReceived,
        category: "Payment",
        linkedPaymentId: milestoneId,
      });
    }

    return milestoneId;
  },
});

/**
 * Update a payment milestone
 */
export const updatePaymentMilestone = mutation({
  args: {
    id: v.id("paymentMilestones"),
    milestone: v.optional(v.string()),
    amountExpected: v.optional(v.number()),
    amountReceived: v.optional(v.number()),
    dateExpected: v.optional(v.number()),
    dateReceived: v.optional(v.number()),
    receiptLink: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("partial"),
        v.literal("completed"),
        v.literal("overdue")
      )
    ),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const milestone = await ctx.db.get(id);
    if (!milestone) {
      throw new Error("Payment milestone not found");
    }

    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

    // Auto-calculate status based on amounts
    const newAmountReceived = updates.amountReceived ?? milestone.amountReceived;
    const newAmountExpected = updates.amountExpected ?? milestone.amountExpected;
    const newDateExpected = updates.dateExpected ?? milestone.dateExpected;

    let newStatus = updates.status ?? milestone.status;
    if (newAmountReceived >= newAmountExpected) {
      newStatus = "completed";
    } else if (newAmountReceived > 0) {
      newStatus = "partial";
    } else if (newDateExpected < Date.now() && newAmountReceived === 0) {
      newStatus = "overdue";
    } else {
      newStatus = "pending";
    }

    await ctx.db.patch(id, { ...filteredUpdates, status: newStatus });

    // Update cash flow entry if amount changed
    if (updates.amountReceived !== undefined) {
      const cashFlowEntries = await ctx.db
        .query("cashFlowEntries")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", milestone.tenderId))
        .collect();

      const linkedEntry = cashFlowEntries.find(
        (entry) => entry.linkedPaymentId === id
      );

      if (linkedEntry) {
        if (newAmountReceived > 0) {
          await ctx.db.patch(linkedEntry._id, {
            amount: newAmountReceived,
            date: updates.dateReceived ?? linkedEntry.date,
            description: `${updates.milestone ?? milestone.milestone} - Payment Received`,
          });
        } else {
          // Remove cash flow entry if no payment received
          await ctx.db.delete(linkedEntry._id);
        }
      } else if (newAmountReceived > 0) {
        // Create new cash flow entry
        await ctx.db.insert("cashFlowEntries", {
          tenderId: milestone.tenderId,
          userId: milestone.userId,
          date: updates.dateReceived ?? milestone.dateExpected,
          type: "inflow",
          description: `${updates.milestone ?? milestone.milestone} - Payment Received`,
          amount: newAmountReceived,
          category: "Payment",
          linkedPaymentId: id,
        });
      }
    }

    return null;
  },
});

/**
 * Delete a payment milestone
 */
export const deletePaymentMilestone = mutation({
  args: { id: v.id("paymentMilestones") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const milestone = await ctx.db.get(args.id);
    if (milestone) {
      // Delete linked cash flow entry
      const cashFlowEntries = await ctx.db
        .query("cashFlowEntries")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", milestone.tenderId))
        .collect();

      const linkedEntry = cashFlowEntries.find(
        (entry) => entry.linkedPaymentId === args.id
      );

      if (linkedEntry) {
        await ctx.db.delete(linkedEntry._id);
      }
    }

    await ctx.db.delete(args.id);
    return null;
  },
});

// ===== CASH FLOW =====

/**
 * Get all cash flow entries for a tender
 */
export const getCashFlowEntries = query({
  args: { tenderId: v.id("tenders") },
  returns: v.array(cashFlowEntryReturnValidator),
  handler: async (ctx, args) => {
    const entries = await ctx.db
      .query("cashFlowEntries")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .collect();

    // Sort by date
    return entries.sort((a, b) => a.date - b.date);
  },
});

/**
 * Get cash flow entries by type (inflow/outflow)
 */
export const getCashFlowByType = query({
  args: {
    tenderId: v.id("tenders"),
    type: v.union(v.literal("inflow"), v.literal("outflow")),
  },
  returns: v.array(cashFlowEntryReturnValidator),
  handler: async (ctx, args) => {
    const entries = await ctx.db
      .query("cashFlowEntries")
      .withIndex("by_tenderId_and_type", (q) =>
        q.eq("tenderId", args.tenderId).eq("type", args.type)
      )
      .collect();

    return entries.sort((a, b) => a.date - b.date);
  },
});

/**
 * Create a manual cash flow entry (not linked to expense or payment)
 */
export const createCashFlowEntry = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
    date: v.number(),
    type: v.union(v.literal("inflow"), v.literal("outflow")),
    description: v.string(),
    amount: v.number(),
    category: v.optional(v.string()),
  },
  returns: v.id("cashFlowEntries"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("cashFlowEntries", args);
  },
});

/**
 * Delete a cash flow entry
 */
export const deleteCashFlowEntry = mutation({
  args: { id: v.id("cashFlowEntries") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return null;
  },
});

// ===== FINANCIAL SUMMARY =====

/**
 * Get comprehensive financial summary for a tender
 */
export const getFinancialSummary = query({
  args: { tenderId: v.id("tenders") },
  returns: v.object({
    bidAmount: v.number(),
    totalPlannedCost: v.number(),
    contingencyReserve: v.number(),
    totalExpenses: v.number(),
    approvedExpenses: v.number(),
    pendingExpenses: v.number(),
    totalPaymentsExpected: v.number(),
    totalPaymentsReceived: v.number(),
    outstandingPayments: v.number(),
    totalInflow: v.number(),
    totalOutflow: v.number(),
    netCashFlow: v.number(),
    currentBalance: v.number(),
    burnRate: v.number(),
    budgetUsedPercentage: v.number(),
    currentProfitMargin: v.number(),
  }),
  handler: async (ctx, args) => {
    // Get bid financials
    const bidFinancials = await ctx.db
      .query("tenderBidFinancials")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .first();

    // Get budget settings
    const budgetSettings = await ctx.db
      .query("budgetSettings")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .first();

    // Get all expenses
    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .collect();

    // Get all payment milestones
    const payments = await ctx.db
      .query("paymentMilestones")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .collect();

    // Get all cash flow entries
    const cashFlowEntries = await ctx.db
      .query("cashFlowEntries")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .collect();

    // Calculate totals
    const bidAmount = bidFinancials?.bidAmount ?? 0;
    const totalPlannedCost = budgetSettings?.totalPlannedCost ?? 0;
    const contingencyReserve = budgetSettings?.contingencyReserve ?? 0;

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const approvedExpenses = expenses
      .filter((e) => e.approvalStatus === "approved")
      .reduce((sum, e) => sum + e.amount, 0);
    const pendingExpenses = expenses
      .filter((e) => e.approvalStatus === "pending")
      .reduce((sum, e) => sum + e.amount, 0);

    const totalPaymentsExpected = payments.reduce(
      (sum, p) => sum + p.amountExpected,
      0
    );
    const totalPaymentsReceived = payments.reduce(
      (sum, p) => sum + p.amountReceived,
      0
    );
    const outstandingPayments = totalPaymentsExpected - totalPaymentsReceived;

    const totalInflow = cashFlowEntries
      .filter((e) => e.type === "inflow")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalOutflow = cashFlowEntries
      .filter((e) => e.type === "outflow")
      .reduce((sum, e) => sum + e.amount, 0);
    const netCashFlow = totalInflow - totalOutflow;
    const currentBalance = netCashFlow;

    // Calculate burn rate (average daily expense over last 30 days)
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const recentExpenses = expenses.filter((e) => e.date >= thirtyDaysAgo);
    const burnRate =
      recentExpenses.length > 0
        ? recentExpenses.reduce((sum, e) => sum + e.amount, 0) / 30
        : totalExpenses / 30;

    // Calculate budget usage
    const totalBudget = totalPlannedCost + contingencyReserve;
    const budgetUsedPercentage =
      totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

    // Calculate current profit margin
    const currentProfit = totalPaymentsReceived - totalExpenses;
    const currentProfitMargin =
      bidAmount > 0 ? (currentProfit / bidAmount) * 100 : 0;

    return {
      bidAmount,
      totalPlannedCost,
      contingencyReserve,
      totalExpenses,
      approvedExpenses,
      pendingExpenses,
      totalPaymentsExpected,
      totalPaymentsReceived,
      outstandingPayments,
      totalInflow,
      totalOutflow,
      netCashFlow,
      currentBalance,
      burnRate,
      budgetUsedPercentage,
      currentProfitMargin,
    };
  },
});

// ===== INITIALIZATION =====

/**
 * Initialize default financial data for a tender
 */
export const initializeFinancials = mutation({
  args: {
    tenderId: v.id("tenders"),
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    // Check if already initialized
    const existingBid = await ctx.db
      .query("tenderBidFinancials")
      .withIndex("by_tenderId", (q) => q.eq("tenderId", args.tenderId))
      .first();

    if (existingBid) {
      return null; // Already initialized
    }

    // Get tender to use estimated value as default bid amount
    const tender = await ctx.db.get(args.tenderId);
    const bidAmount = tender?.estimatedValue ?? 0;
    const plannedCost = bidAmount * 0.85;

    // Create default bid financials
    await ctx.db.insert("tenderBidFinancials", {
      tenderId: args.tenderId,
      userId: args.userId,
      bidAmount,
      expectedProfitMargin: 15,
      taxAmount: 0,
      costBreakdown: [
        { category: "Materials", amount: plannedCost * 0.45, percentage: 45 },
        { category: "Labor", amount: plannedCost * 0.30, percentage: 30 },
        { category: "Overhead", amount: plannedCost * 0.15, percentage: 15 },
        { category: "Contingency", amount: plannedCost * 0.10, percentage: 10 },
      ],
    });

    // Create default budget settings
    await ctx.db.insert("budgetSettings", {
      tenderId: args.tenderId,
      userId: args.userId,
      totalPlannedCost: plannedCost,
      contingencyReserve: plannedCost * 0.10,
      costVarianceTarget: 5,
    });

    // Create default budget categories
    const categories = [
      { category: "Labor", percentage: 0.30 },
      { category: "Materials", percentage: 0.40 },
      { category: "Logistics", percentage: 0.15 },
      { category: "Subcontractors", percentage: 0.10 },
      { category: "Miscellaneous", percentage: 0.05 },
    ];

    for (const cat of categories) {
      await ctx.db.insert("budgetCategories", {
        tenderId: args.tenderId,
        userId: args.userId,
        category: cat.category,
        plannedAmount: plannedCost * cat.percentage,
      });
    }

    // Create default payment milestones
    const now = Date.now();
    const milestones = [
      { milestone: "Initial Payment", percentage: 0.30, daysFromNow: 0 },
      { milestone: "Mid-Project Payment", percentage: 0.40, daysFromNow: 90 },
      { milestone: "Final Payment", percentage: 0.30, daysFromNow: 180 },
    ];

    for (const m of milestones) {
      await ctx.db.insert("paymentMilestones", {
        tenderId: args.tenderId,
        userId: args.userId,
        milestone: m.milestone,
        amountExpected: bidAmount * m.percentage,
        amountReceived: 0,
        dateExpected: now + m.daysFromNow * 24 * 60 * 60 * 1000,
        status: "pending",
      });
    }

    return null;
  },
});

