import { query } from "./_generated/server";
import { v } from "convex/values";

// ===== PERFORMANCE SCORECARD =====

/**
 * Get performance scorecard data for a user
 */
export const getPerformanceScorecard = query({
  args: { userId: v.string() },
  returns: v.object({
    totalTenders: v.number(),
    totalWon: v.number(),
    totalValue: v.number(),
    totalMargin: v.number(),
    totalTendersChange: v.number(),
    totalWonChange: v.number(),
    totalValueChange: v.number(),
    totalMarginChange: v.number(),
  }),
  handler: async (ctx, args) => {
    // Get all tenders for the user
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    // Filter out trashed tenders
    const activeTenders = tenders.filter((t) => t.status !== "trashed");

    // Get won tenders (status = "won" or "awarded")
    const wonTenders = activeTenders.filter(
      (t) => t.status === "won" || t.status === "awarded"
    );

    // Calculate total value from won tenders' estimated values
    const totalValue = wonTenders.reduce((sum, t) => {
      return sum + (t.estimatedValue || 0);
    }, 0);

    // Get financial data for won tenders
    let totalMargin = 0;
    for (const tender of wonTenders) {
      const bidFinancials = await ctx.db
        .query("tenderBidFinancials")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", tender._id))
        .first();

      if (bidFinancials) {
        const profit = bidFinancials.bidAmount * (bidFinancials.expectedProfitMargin / 100);
        totalMargin += profit;
      }
    }

    // Calculate changes (comparing last 30 days vs previous 30 days)
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const sixtyDaysAgo = now - 60 * 24 * 60 * 60 * 1000;

    const recentTenders = activeTenders.filter(
      (t) => t._creationTime >= thirtyDaysAgo
    );
    const previousTenders = activeTenders.filter(
      (t) => t._creationTime >= sixtyDaysAgo && t._creationTime < thirtyDaysAgo
    );

    const recentWon = recentTenders.filter(
      (t) => t.status === "won" || t.status === "awarded"
    );
    const previousWon = previousTenders.filter(
      (t) => t.status === "won" || t.status === "awarded"
    );

    const recentValue = recentWon.reduce((sum, t) => sum + (t.estimatedValue || 0), 0);
    const previousValue = previousWon.reduce((sum, t) => sum + (t.estimatedValue || 0), 0);

    const totalTendersChange =
      previousTenders.length > 0
        ? ((recentTenders.length - previousTenders.length) / previousTenders.length) * 100
        : recentTenders.length > 0 ? 100 : 0;

    const totalWonChange =
      previousWon.length > 0
        ? ((recentWon.length - previousWon.length) / previousWon.length) * 100
        : recentWon.length > 0 ? 100 : 0;

    const totalValueChange =
      previousValue > 0
        ? ((recentValue - previousValue) / previousValue) * 100
        : recentValue > 0 ? 100 : 0;

    // Calculate margin change (simplified - would need historical data for accurate calculation)
    const totalMarginChange = totalValueChange * 0.8; // Approximate

    return {
      totalTenders: activeTenders.length,
      totalWon: wonTenders.length,
      totalValue,
      totalMargin,
      totalTendersChange: Math.round(totalTendersChange),
      totalWonChange: Math.round(totalWonChange),
      totalValueChange: Math.round(totalValueChange),
      totalMarginChange: Math.round(totalMarginChange),
    };
  },
});

// ===== TENDER PERFORMANCE QUICK STATS =====

/**
 * Get tender performance quick stats for a user
 */
export const getTenderPerformanceStats = query({
  args: { userId: v.string() },
  returns: v.object({
    winRate: v.number(),
    lossRate: v.number(),
    totalBids: v.number(),
    winsByValue: v.number(),
    winsByCount: v.number(),
  }),
  handler: async (ctx, args) => {
    // Get all tenders for the user
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    // Filter out trashed and draft tenders
    const submittedTenders = tenders.filter(
      (t) => t.status !== "trashed" && t.status !== "draft"
    );

    // Get won and lost tenders
    const wonTenders = submittedTenders.filter(
      (t) => t.status === "won" || t.status === "awarded"
    );
    const lostTenders = submittedTenders.filter(
      (t) => t.status === "lost" || t.status === "rejected"
    );

    const totalBids = submittedTenders.length;
    const winsByCount = wonTenders.length;

    // Calculate wins by value
    const winsByValue = wonTenders.reduce((sum, t) => {
      return sum + (t.estimatedValue || 0);
    }, 0);

    // Calculate win/loss rates
    const winRate = totalBids > 0 ? (winsByCount / totalBids) * 100 : 0;
    const lossRate = totalBids > 0 ? (lostTenders.length / totalBids) * 100 : 0;

    return {
      winRate: Math.round(winRate * 10) / 10, // Round to 1 decimal
      lossRate: Math.round(lossRate * 10) / 10,
      totalBids,
      winsByValue,
      winsByCount,
    };
  },
});

// ===== FINANCIAL OVERVIEW =====

/**
 * Get financial overview data for a user
 */
export const getFinancialOverview = query({
  args: { userId: v.string() },
  returns: v.object({
    averageBidAmount: v.number(),
    averageContractValueWon: v.number(),
    averageProfitMargin: v.number(),
    budgetVariance: v.number(),
    profitMarginTrend: v.array(
      v.object({
        month: v.string(),
        margin: v.number(),
        revenue: v.number(),
        cost: v.number(),
      })
    ),
  }),
  handler: async (ctx, args) => {
    // Get all tenders for the user
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    const activeTenders = tenders.filter((t) => t.status !== "trashed");

    // Get all bid financials
    const bidAmounts: number[] = [];
    const contractValues: number[] = [];
    const profitMargins: number[] = [];

    for (const tender of activeTenders) {
      const bidFinancials = await ctx.db
        .query("tenderBidFinancials")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", tender._id))
        .first();

      if (bidFinancials) {
        bidAmounts.push(bidFinancials.bidAmount);
        if (tender.status === "won" || tender.status === "awarded") {
          contractValues.push(bidFinancials.bidAmount);
          profitMargins.push(bidFinancials.expectedProfitMargin);
        }
      }
    }

    // Calculate averages
    const averageBidAmount =
      bidAmounts.length > 0
        ? bidAmounts.reduce((sum, amt) => sum + amt, 0) / bidAmounts.length
        : 0;

    const averageContractValueWon =
      contractValues.length > 0
        ? contractValues.reduce((sum, val) => sum + val, 0) / contractValues.length
        : 0;

    const averageProfitMargin =
      profitMargins.length > 0
        ? profitMargins.reduce((sum, margin) => sum + margin, 0) / profitMargins.length
        : 0;

    // Calculate budget variance (simplified - compare planned vs actual)
    let totalPlanned = 0;
    let totalSpent = 0;

    for (const tender of activeTenders) {
      const budgetSettings = await ctx.db
        .query("budgetSettings")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", tender._id))
        .first();

      if (budgetSettings) {
        totalPlanned += budgetSettings.totalPlannedCost;

        const expenses = await ctx.db
          .query("expenses")
          .withIndex("by_tenderId", (q) => q.eq("tenderId", tender._id))
          .collect();

        const spent = expenses.reduce((sum, e) => sum + e.amount, 0);
        totalSpent += spent;
      }
    }

    const budgetVariance =
      totalPlanned > 0 ? ((totalSpent - totalPlanned) / totalPlanned) * 100 : 0;

    // Generate profit margin trend (last 12 months)
    const now = Date.now();
    const months: Array<{ month: string; margin: number; revenue: number; cost: number }> = [];

    for (let i = 11; i >= 0; i--) {
      const monthStart = new Date(now);
      monthStart.setMonth(monthStart.getMonth() - i);
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const monthEnd = new Date(monthStart);
      monthEnd.setMonth(monthEnd.getMonth() + 1);
      monthEnd.setMilliseconds(monthEnd.getMilliseconds() - 1);

      const monthStartTs = monthStart.getTime();
      const monthEndTs = monthEnd.getTime();

      let monthRevenue = 0;
      let monthCost = 0;

      for (const tender of activeTenders) {
        // Get payments received in this month
        const payments = await ctx.db
          .query("paymentMilestones")
          .withIndex("by_tenderId", (q) => q.eq("tenderId", tender._id))
          .collect();

        const monthPayments = payments.filter(
          (p) => p.dateReceived && p.dateReceived >= monthStartTs && p.dateReceived <= monthEndTs
        );
        monthRevenue += monthPayments.reduce((sum, p) => sum + p.amountReceived, 0);

        // Get expenses in this month
        const expenses = await ctx.db
          .query("expenses")
          .withIndex("by_tenderId", (q) => q.eq("tenderId", tender._id))
          .collect();

        const monthExpenses = expenses.filter(
          (e) => e.date >= monthStartTs && e.date <= monthEndTs
        );
        monthCost += monthExpenses.reduce((sum, e) => sum + e.amount, 0);
      }

      const monthMargin = monthRevenue > 0 ? ((monthRevenue - monthCost) / monthRevenue) * 100 : 0;

      months.push({
        month: monthStart.toLocaleDateString("en-US", { month: "short" }),
        margin: Math.round(monthMargin * 10) / 10,
        revenue: Math.round(monthRevenue),
        cost: Math.round(monthCost),
      });
    }

    return {
      averageBidAmount: Math.round(averageBidAmount),
      averageContractValueWon: Math.round(averageContractValueWon),
      averageProfitMargin: Math.round(averageProfitMargin * 10) / 10,
      budgetVariance: Math.round(budgetVariance * 10) / 10,
      profitMarginTrend: months,
    };
  },
});

// ===== TOP COST DRIVERS =====

/**
 * Get top cost drivers for a user by time range
 */
export const getTopCostDrivers = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      category: v.string(),
      amount: v.number(),
      percentage: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    // Calculate time range
    const now = Date.now();
    const months = args.timeRange === "3m" ? 3 : args.timeRange === "6m" ? 6 : 12;
    const startTime = now - months * 30 * 24 * 60 * 60 * 1000;

    // Get all tenders for the user
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    const activeTenders = tenders.filter((t) => t.status !== "trashed");

    // Aggregate expenses by category
    const categoryTotals: Record<string, number> = {};

    for (const tender of activeTenders) {
      const expenses = await ctx.db
        .query("expenses")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", tender._id))
        .collect();

      const filteredExpenses = expenses.filter((e) => e.date >= startTime);

      for (const expense of filteredExpenses) {
        const category = expense.category || "Other";
        categoryTotals[category] = (categoryTotals[category] || 0) + expense.amount;
      }
    }

    // Calculate total
    const total = Object.values(categoryTotals).reduce((sum, amt) => sum + amt, 0);

    // Convert to array and calculate percentages
    const costDrivers = Object.entries(categoryTotals)
      .map(([category, amount]) => ({
        category,
        amount: Math.round(amount),
        percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5); // Top 5

    // Map category names to match expected format
    const categoryMap: Record<string, string> = {
      Materials: "Materials",
      Labor: "Labor",
      Equipment: "Equipment",
      Logistics: "Overhead",
      Subcontractors: "Overhead",
      Miscellaneous: "Other",
    };

    const mappedDrivers = costDrivers.map((driver) => ({
      ...driver,
      category: categoryMap[driver.category] || driver.category,
    }));

    // Aggregate by mapped category
    const aggregated: Record<string, { amount: number; percentage: number }> = {};
    for (const driver of mappedDrivers) {
      if (aggregated[driver.category]) {
        aggregated[driver.category].amount += driver.amount;
      } else {
        aggregated[driver.category] = {
          amount: driver.amount,
          percentage: driver.percentage,
        };
      }
    }

    // Recalculate percentages based on aggregated totals
    const aggregatedTotal = Object.values(aggregated).reduce(
      (sum, item) => sum + item.amount,
      0
    );

    return Object.entries(aggregated)
      .map(([category, data]) => ({
        category,
        amount: data.amount,
        percentage: aggregatedTotal > 0 ? Math.round((data.amount / aggregatedTotal) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  },
});

