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

// ===== LOSS REASONS PIE =====

/**
 * Get loss reasons breakdown for a user
 */
export const getLossReasons = query({
  args: { userId: v.string() },
  returns: v.array(
    v.object({
      reason: v.string(),
      losses: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    // Get all tenders for the user
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    // Filter lost tenders with loss reasons
    const lostTenders = tenders.filter(
      (t) => (t.status === "lost" || t.status === "rejected") && t.lossReason
    );

    // Aggregate by loss reason
    const reasonCounts: Record<string, number> = {};
    for (const tender of lostTenders) {
      const reason = tender.lossReason || "Other";
      reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
    }

    // Map to expected format
    const reasonMap: Record<string, string> = {
      "Pricing too high": "pricing",
      "Missing documents": "documents",
      "Late submission": "late",
      "Non-compliance": "compliance",
    };

    const result = Object.entries(reasonCounts).map(([reason, count]) => ({
      reason: reasonMap[reason] || reason.toLowerCase().replace(/\s+/g, ""),
      losses: count,
    }));

    // If no data, return empty array
    return result.length > 0 ? result : [];
  },
});

// ===== WIN RATE BY TYPE =====

/**
 * Get win rate by tender category/type
 */
export const getWinRateByType = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      category: v.string(),
      winRate: v.number(),
      count: v.number(),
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

    // Filter tenders within time range and exclude trashed/draft
    const filteredTenders = tenders.filter(
      (t) =>
        t.status !== "trashed" &&
        t.status !== "draft" &&
        t._creationTime >= startTime &&
        t.category
    );

    // Group by category
    const categoryStats: Record<
      string,
      { total: number; won: number }
    > = {};

    for (const tender of filteredTenders) {
      const category = tender.category || "Other";
      if (!categoryStats[category]) {
        categoryStats[category] = { total: 0, won: 0 };
      }
      categoryStats[category].total += 1;
      if (tender.status === "won" || tender.status === "awarded") {
        categoryStats[category].won += 1;
      }
    }

    // Calculate win rates
    const result = Object.entries(categoryStats)
      .map(([category, stats]) => ({
        category,
        winRate: stats.total > 0 ? Math.round((stats.won / stats.total) * 100) : 0,
        count: stats.total,
      }))
      .sort((a, b) => b.winRate - a.winRate)
      .slice(0, 5); // Top 5

    return result.length > 0 ? result : [];
  },
});

// ===== CLIENT & MARKET INSIGHTS =====

/**
 * Get top clients by revenue
 */
export const getTopClientsByRevenue = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      name: v.string(),
      revenue: v.number(),
      wins: v.number(),
      winRate: v.number(),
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

    // Filter won tenders within time range
    const wonTenders = tenders.filter(
      (t) =>
        (t.status === "won" || t.status === "awarded") &&
        t._creationTime >= startTime &&
        t.procuringEntity
    );

    // Group by procuring entity
    const clientStats: Record<
      string,
      { revenue: number; wins: number; total: number }
    > = {};

    for (const tender of wonTenders) {
      const client = tender.procuringEntity || "Unknown";
      if (!clientStats[client]) {
        clientStats[client] = { revenue: 0, wins: 0, total: 0 };
      }
      clientStats[client].revenue += tender.estimatedValue || 0;
      clientStats[client].wins += 1;
    }

    // Get total bids per client for win rate calculation
    const allClientTenders = tenders.filter(
      (t) => t._creationTime >= startTime && t.procuringEntity
    );
    for (const tender of allClientTenders) {
      const client = tender.procuringEntity || "Unknown";
      if (clientStats[client]) {
        clientStats[client].total += 1;
      } else {
        clientStats[client] = { revenue: 0, wins: 0, total: 1 };
      }
    }

    // Calculate win rates and format
    const result = Object.entries(clientStats)
      .map(([name, stats]) => ({
        name,
        revenue: Math.round(stats.revenue),
        wins: stats.wins,
        winRate: stats.total > 0 ? Math.round((stats.wins / stats.total) * 100) : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5); // Top 5

    return result.length > 0 ? result : [];
  },
});

/**
 * Get best performing categories
 */
export const getBestPerformingCategories = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      category: v.string(),
      winRate: v.number(),
      avgValue: v.number(),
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

    // Filter tenders within time range
    const filteredTenders = tenders.filter(
      (t) => t._creationTime >= startTime && t.status !== "trashed" && t.category
    );

    // Group by category
    const categoryStats: Record<
      string,
      { total: number; won: number; totalValue: number; wonValue: number }
    > = {};

    for (const tender of filteredTenders) {
      const category = tender.category || "Other";
      if (!categoryStats[category]) {
        categoryStats[category] = { total: 0, won: 0, totalValue: 0, wonValue: 0 };
      }
      categoryStats[category].total += 1;
      categoryStats[category].totalValue += tender.estimatedValue || 0;
      if (tender.status === "won" || tender.status === "awarded") {
        categoryStats[category].won += 1;
        categoryStats[category].wonValue += tender.estimatedValue || 0;
      }
    }

    // Calculate win rates and average values
    const result = Object.entries(categoryStats)
      .map(([category, stats]) => ({
        category,
        winRate: stats.total > 0 ? Math.round((stats.won / stats.total) * 100) : 0,
        avgValue: stats.won > 0 ? Math.round(stats.wonValue / stats.won) : 0,
      }))
      .filter((item) => item.winRate > 0) // Only categories with wins
      .sort((a, b) => b.winRate - a.winRate)
      .slice(0, 4); // Top 4

    return result.length > 0 ? result : [];
  },
});

/**
 * Get worst performing categories
 */
export const getWorstPerformingCategories = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      category: v.string(),
      winRate: v.number(),
      avgValue: v.number(),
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

    // Filter tenders within time range
    const filteredTenders = tenders.filter(
      (t) => t._creationTime >= startTime && t.status !== "trashed" && t.category
    );

    // Group by category
    const categoryStats: Record<
      string,
      { total: number; won: number; totalValue: number; wonValue: number }
    > = {};

    for (const tender of filteredTenders) {
      const category = tender.category || "Other";
      if (!categoryStats[category]) {
        categoryStats[category] = { total: 0, won: 0, totalValue: 0, wonValue: 0 };
      }
      categoryStats[category].total += 1;
      categoryStats[category].totalValue += tender.estimatedValue || 0;
      if (tender.status === "won" || tender.status === "awarded") {
        categoryStats[category].won += 1;
        categoryStats[category].wonValue += tender.estimatedValue || 0;
      }
    }

    // Calculate win rates and average values
    const result = Object.entries(categoryStats)
      .map(([category, stats]) => ({
        category,
        winRate: stats.total > 0 ? Math.round((stats.won / stats.total) * 100) : 0,
        avgValue: stats.total > 0 ? Math.round(stats.totalValue / stats.total) : 0,
      }))
      .filter((item) => item.winRate >= 0) // Filter valid entries
      .sort((a, b) => a.winRate - b.winRate) // Sort by lowest win rate
      .slice(0, 3); // Bottom 3

    return result.length > 0 ? result : [];
  },
});

/**
 * Get average tender value by sector/category
 */
export const getAvgTenderValueBySector = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      sector: v.string(),
      value: v.number(),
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

    // Filter tenders within time range
    const filteredTenders = tenders.filter(
      (t) => t._creationTime >= startTime && t.status !== "trashed" && t.category
    );

    // Group by category (sector)
    const sectorStats: Record<string, { total: number; sum: number }> = {};

    for (const tender of filteredTenders) {
      const sector = tender.category || "Other";
      if (!sectorStats[sector]) {
        sectorStats[sector] = { total: 0, sum: 0 };
      }
      sectorStats[sector].total += 1;
      sectorStats[sector].sum += tender.estimatedValue || 0;
    }

    // Calculate averages
    const result = Object.entries(sectorStats)
      .map(([sector, stats]) => ({
        sector,
        value: stats.total > 0 ? Math.round(stats.sum / stats.total) : 0,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6); // Top 6

    return result.length > 0 ? result : [];
  },
});

// ===== BID PREPARATION EFFICIENCY =====

/**
 * Get bid preparation efficiency metrics
 */
export const getBidPreparationEfficiency = query({
  args: { userId: v.string() },
  returns: v.object({
    averageBidPrepTime: v.number(),
    timeLostByPoorPlanning: v.number(),
    bidCompletionRate: v.number(),
  }),
  handler: async (ctx, args) => {
    // Get all tenders for the user
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    // Filter active tenders with dates
    const tendersWithDates = tenders.filter(
      (t) =>
        t.status !== "trashed" &&
        t.publishedDate &&
        t.submissionDeadline &&
        t.publishedDate < t.submissionDeadline
    );

    if (tendersWithDates.length === 0) {
      return {
        averageBidPrepTime: 0,
        timeLostByPoorPlanning: 0,
        bidCompletionRate: 0,
      };
    }

    // Calculate average prep time (days from published to submission deadline)
    const prepTimes: number[] = [];
    for (const tender of tendersWithDates) {
      const days = Math.round(
        (tender.submissionDeadline! - tender.publishedDate!) / (1000 * 60 * 60 * 24)
      );
      prepTimes.push(days);
    }

    const averageBidPrepTime =
      prepTimes.length > 0
        ? Math.round(prepTimes.reduce((sum, days) => sum + days, 0) / prepTimes.length)
        : 0;

    // Calculate time lost by poor planning (tenders submitted late or not submitted)
    const lateOrIncomplete = tendersWithDates.filter(
      (t) => t.status === "lost" || t.status === "rejected" || t.status === "draft"
    );
    const timeLostByPoorPlanning =
      lateOrIncomplete.length > 0
        ? Math.round((lateOrIncomplete.length / tendersWithDates.length) * averageBidPrepTime * 0.3)
        : 0;

    // Calculate completion rate (submitted vs total)
    const submitted = tendersWithDates.filter(
      (t) => t.status !== "draft" && t.status !== "trashed"
    );
    const bidCompletionRate =
      tendersWithDates.length > 0
        ? Math.round((submitted.length / tendersWithDates.length) * 100)
        : 0;

    return {
      averageBidPrepTime,
      timeLostByPoorPlanning,
      bidCompletionRate,
    };
  },
});

// ===== COMMON BOTTLENECKS =====

/**
 * Get common bottlenecks (returns empty for now - no data source)
 */
export const getCommonBottlenecks = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      name: v.string(),
      frequency: v.number(),
      avgDelay: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    // No data source available - return empty array
    return [];
  },
});

// ===== OPERATIONAL EFFICIENCY =====

/**
 * Get operational efficiency metrics (returns zero for now - no data source)
 */
export const getOperationalEfficiency = query({
  args: { userId: v.string() },
  returns: v.object({
    averageProjectDelay: v.number(),
    taskCompletionRate: v.number(),
    activityOverrunFrequency: v.number(),
    executionSuccessScore: v.number(),
  }),
  handler: async (ctx, args) => {
    // No data source available - return zeros
    return {
      averageProjectDelay: 0,
      taskCompletionRate: 0,
      activityOverrunFrequency: 0,
      executionSuccessScore: 0,
    };
  },
});

// ===== EXPENSE SPIKES =====

/**
 * Get expense spikes by month
 */
export const getExpenseSpikes = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      month: v.string(),
      amount: v.number(),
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

    // Aggregate expenses by month
    const monthExpenses: Record<string, number> = {};

    for (const tender of activeTenders) {
      const expenses = await ctx.db
        .query("expenses")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", tender._id))
        .collect();

      const filteredExpenses = expenses.filter((e) => e.date >= startTime);

      for (const expense of filteredExpenses) {
        const date = new Date(expense.date);
        const monthKey = date.toLocaleDateString("en-US", { month: "short" });
        monthExpenses[monthKey] = (monthExpenses[monthKey] || 0) + expense.amount;
      }
    }

    // Calculate average to identify spikes (expenses > 2x average)
    const amounts = Object.values(monthExpenses);
    const average = amounts.length > 0 ? amounts.reduce((sum, amt) => sum + amt, 0) / amounts.length : 0;
    const threshold = average * 2;

    // Generate all months in range and mark spikes
    const result: Array<{ month: string; amount: number }> = [];
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setMonth(date.getMonth() - i);
      const monthKey = date.toLocaleDateString("en-US", { month: "short" });
      const amount = monthExpenses[monthKey] || 0;
      // Only include if it's a spike (above threshold) or zero
      result.push({
        month: monthKey,
        amount: amount > threshold ? amount : 0,
      });
    }

    return result;
  },
});

// ===== DOCUMENT COMPLIANCE =====

/**
 * Get document compliance metrics (returns zero for now - no data source)
 */
export const getDocumentCompliance = query({
  args: { userId: v.string() },
  returns: v.object({
    documentTimeliness: v.number(),
    complianceScore: v.number(),
    resubmissionFrequency: v.number(),
  }),
  handler: async (ctx, args) => {
    // No data source available - return zeros
    return {
      documentTimeliness: 0,
      complianceScore: 0,
      resubmissionFrequency: 0,
    };
  },
});

/**
 * Get document issues (missing and error-prone documents)
 */
export const getDocumentIssues = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      name: v.string(),
      missingCount: v.number(),
      errors: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    // No data source available - return empty array
    return [];
  },
});

// ===== RISK INSIGHTS =====

/**
 * Get tenders at risk
 */
export const getTendersAtRisk = query({
  args: { userId: v.string() },
  returns: v.array(
    v.object({
      id: v.string(),
      name: v.string(),
      risk: v.string(),
      reason: v.string(),
      daysOverdue: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    // Get all tenders for the user
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    const now = Date.now();
    const activeTenders = tenders.filter((t) => t.status !== "trashed" && t.status !== "draft");

    const atRisk: Array<{
      id: string;
      name: string;
      risk: string;
      reason: string;
      daysOverdue: number;
    }> = [];

    for (const tender of activeTenders) {
      let riskLevel = "";
      let reason = "";
      let daysOverdue = 0;

      // Check if overdue
      if (tender.submissionDeadline && tender.submissionDeadline < now) {
        daysOverdue = Math.round((now - tender.submissionDeadline) / (1000 * 60 * 60 * 24));
        if (tender.status !== "won" && tender.status !== "awarded") {
          riskLevel = "High";
          reason = "Overdue & over budget";
        }
      }

      // Check if low success chance (lost multiple times in category)
      if (!riskLevel && tender.category) {
        const categoryTenders = activeTenders.filter((t) => t.category === tender.category);
        const lostCount = categoryTenders.filter(
          (t) => t.status === "lost" || t.status === "rejected"
        ).length;
        if (lostCount > categoryTenders.length * 0.6) {
          riskLevel = "Medium";
          reason = "Low success chance";
        }
      }

      // Check cash flow risk (high value, not won)
      if (!riskLevel && tender.estimatedValue && tender.estimatedValue > 100000) {
        if (tender.status !== "won" && tender.status !== "awarded") {
          riskLevel = "High";
          reason = "Cash flow risk";
        }
      }

      if (riskLevel) {
        atRisk.push({
          id: tender.displayCode || tender._id,
          name: tender.tenderTitle || "Untitled Tender",
          risk: riskLevel,
          reason,
          daysOverdue,
        });
      }
    }

    return atRisk.slice(0, 5); // Top 5
  },
});

/**
 * Get cash flow risk
 */
export const getCashFlowRisk = query({
  args: { userId: v.string() },
  returns: v.object({
    predictedProblems: v.number(),
    totalAtRisk: v.number(),
    monthsAhead: v.number(),
  }),
  handler: async (ctx, args) => {
    // Get all tenders for the user
    const tenders = await ctx.db
      .query("tenders")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    const now = Date.now();
    const threeMonthsAhead = now + 3 * 30 * 24 * 60 * 60 * 1000;

    // Find tenders with high value that are not won and have upcoming deadlines
    const atRiskTenders = tenders.filter(
      (t) =>
        t.status !== "trashed" &&
        t.status !== "won" &&
        t.status !== "awarded" &&
        t.estimatedValue &&
        t.estimatedValue > 50000 &&
        t.submissionDeadline &&
        t.submissionDeadline <= threeMonthsAhead
    );

    const totalAtRisk = atRiskTenders.reduce((sum, t) => sum + (t.estimatedValue || 0), 0);

    return {
      predictedProblems: atRiskTenders.length,
      totalAtRisk: Math.round(totalAtRisk),
      monthsAhead: 3,
    };
  },
});

/**
 * Get high-risk categories
 */
export const getHighRiskCategories = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      category: v.string(),
      riskLevel: v.string(),
      failureRate: v.number(),
      avgOverrun: v.number(),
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

    // Filter tenders within time range
    const filteredTenders = tenders.filter(
      (t) => t._creationTime >= startTime && t.status !== "trashed" && t.category
    );

    // Group by category and calculate failure rates
    const categoryStats: Record<
      string,
      { total: number; failed: number; totalValue: number; failedValue: number }
    > = {};

    for (const tender of filteredTenders) {
      const category = tender.category || "Other";
      if (!categoryStats[category]) {
        categoryStats[category] = { total: 0, failed: 0, totalValue: 0, failedValue: 0 };
      }
      categoryStats[category].total += 1;
      categoryStats[category].totalValue += tender.estimatedValue || 0;
      if (tender.status === "lost" || tender.status === "rejected") {
        categoryStats[category].failed += 1;
        categoryStats[category].failedValue += tender.estimatedValue || 0;
      }
    }

    // Calculate risk metrics
    const result = Object.entries(categoryStats)
      .map(([category, stats]) => {
        const failureRate = stats.total > 0 ? Math.round((stats.failed / stats.total) * 100) : 0;
        const avgValue = stats.total > 0 ? stats.totalValue / stats.total : 0;
        const failedAvgValue = stats.failed > 0 ? stats.failedValue / stats.failed : 0;
        const avgOverrun = avgValue > 0 ? Math.round(((failedAvgValue - avgValue) / avgValue) * 100) : 0;

        let riskLevel = "Low";
        if (failureRate >= 60) {
          riskLevel = "High";
        } else if (failureRate >= 40) {
          riskLevel = "Medium";
        }

        return {
          category,
          riskLevel,
          failureRate,
          avgOverrun: Math.max(0, avgOverrun),
        };
      })
      .filter((item) => item.failureRate > 0)
      .sort((a, b) => b.failureRate - a.failureRate)
      .slice(0, 4);

    return result;
  },
});

/**
 * Get loss-making tenders
 */
export const getLossMakingTenders = query({
  args: {
    userId: v.string(),
    timeRange: v.union(v.literal("3m"), v.literal("6m"), v.literal("12m")),
  },
  returns: v.array(
    v.object({
      id: v.string(),
      name: v.string(),
      projectedLoss: v.number(),
      reason: v.string(),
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

    // Filter active tenders within time range
    const filteredTenders = tenders.filter(
      (t) => t._creationTime >= startTime && t.status !== "trashed"
    );

    const lossMaking: Array<{
      id: string;
      name: string;
      projectedLoss: number;
      reason: string;
    }> = [];

    for (const tender of filteredTenders) {
      // Check if expenses exceed estimated value
      const expenses = await ctx.db
        .query("expenses")
        .withIndex("by_tenderId", (q) => q.eq("tenderId", tender._id))
        .collect();

      const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
      const estimatedValue = tender.estimatedValue || 0;

      if (totalExpenses > estimatedValue && estimatedValue > 0) {
        const projectedLoss = totalExpenses - estimatedValue;
        lossMaking.push({
          id: tender.displayCode || tender._id,
          name: tender.tenderTitle || "Untitled Tender",
          projectedLoss: Math.round(projectedLoss),
          reason: "Underestimated costs",
        });
      } else if (tender.lossReason && (tender.status === "lost" || tender.status === "rejected")) {
        // Check if lost with a reason that suggests cost issues
        if (tender.lossReason.includes("cost") || tender.lossReason.includes("price")) {
          lossMaking.push({
            id: tender.displayCode || tender._id,
            name: tender.tenderTitle || "Untitled Tender",
            projectedLoss: Math.round(estimatedValue * 0.1), // Estimate 10% loss
            reason: tender.lossReason,
          });
        }
      }
    }

    return lossMaking
      .sort((a, b) => b.projectedLoss - a.projectedLoss)
      .slice(0, 4);
  },
});

