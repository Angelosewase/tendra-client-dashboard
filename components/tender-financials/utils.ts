/**
 * Shared utilities for financial components
 */

/**
 * Format a number as currency based on the provided currency code
 */
export function formatCurrency(amount: number, currency: string = "USD"): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString()} ${currency}`;
  }
}

/**
 * Common expense categories used across financial components
 */
export const EXPENSE_CATEGORIES = [
  "Materials",
  "Labor",
  "Logistics",
  "Subcontractors",
  "Miscellaneous",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

/**
 * Payment methods supported in the system
 */
export const PAYMENT_METHODS = [
  "Cash",
  "Bank Transfer",
  "Mobile Money",
  "Cheque",
  "Credit Card",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/**
 * Calculate percentage safely
 */
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return (value / total) * 100;
}

