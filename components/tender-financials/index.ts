/**
 * Tender Financials Components
 * 
 * This module provides financial management components for tender tracking.
 * 
 * Components:
 * - BidFinancialOverview: Bid amount, cost breakdown, and expected profit margin
 * - BudgetPlan: Category budgets, contingency reserve, and cost variance targets
 * - ExpensesTracker: Track actual expenses with approval workflow
 * - FinancialHealthDashboard: Real-time financial metrics (also serves as final summary with isFinalSummary prop)
 * - PaymentStatus: Track client payments and outstanding balances
 * - CashFlowTimeline: Inflow/outflow tracking over time
 */

export { BidFinancialOverview } from "./bid-financial-overview";
export { BudgetPlan } from "./budget-plan";
export { ExpensesTracker } from "./expenses-tracker";
export { FinancialHealthDashboard } from "./financial-health-dashboard";
export { PaymentStatus } from "./payment-status";
export { CashFlowTimeline } from "./cash-flow-timeline";

// Utilities
export {
  formatCurrency,
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
  calculatePercentage,
  type ExpenseCategory,
  type PaymentMethod,
} from "./utils";

