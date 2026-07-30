/**
 * Finance domain types — accounts, categories, transactions, budgets.
 */
export type AccountType = 'cash' | 'checking' | 'savings' | 'credit' | 'investment' | 'other';
export type TransactionType = 'expense' | 'income' | 'transfer';
export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';

export interface FinanceAccount {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  currency: string; // ISO 4217
  openingBalance: string; // decimal string, "0.00"
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FinanceCategory {
  id: string;
  userId: string;
  parentId: string | null;
  name: string;
  icon: string | null;
  color: string | null;
  monthlyBudget: string | null;
  createdAt: string;
}

export interface FinanceTransaction {
  id: string;
  userId: string;
  accountId: string;
  categoryId: string | null;
  type: TransactionType;
  amount: string;
  currency: string;
  occurredOn: string;
  payee: string | null;
  notes: string | null;
  transferGroupId: string | null;
  createdAt: string;
}

export interface FinanceBudget {
  id: string;
  userId: string;
  categoryId: string | null;
  amount: string;
  period: BudgetPeriod;
  startsOn: string;
  endsOn: string | null;
  createdAt: string;
}

export interface FinanceMonthlySummary {
  month: string; // YYYY-MM
  income: string;
  expense: string;
  net: string;
  count: number;
}

export interface FinanceCategoryBreakdown {
  categoryId: string | null;
  categoryName: string;
  color: string | null;
  amount: string;
  count: number;
}

export interface FinanceReportTotals {
  income: string;
  expense: string;
  net: string;
  savingsRate: number; // percent, 0..100
  transactionCount: number;
}

export interface FinanceMonthlyReport {
  from: string;
  to: string;
  totals: FinanceReportTotals;
  months: FinanceMonthlySummary[];
}