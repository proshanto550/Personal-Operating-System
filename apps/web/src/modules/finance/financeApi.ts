import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/http';
import type {
  AccountType,
  BudgetPeriod,
  FinanceAccount,
  FinanceBudget,
  FinanceCategory,
  FinanceCategoryBreakdown,
  FinanceMonthlyReport,
  FinanceTransaction,
  TransactionType,
} from './finance.types';

// ── Accounts ────────────────────────────────────────────────────────────────

export interface CreateAccountPayload {
  name: string;
  type: AccountType;
  currency?: string;
  openingBalance?: string;
}
export type UpdateAccountPayload = Partial<CreateAccountPayload>;

// ── Categories ──────────────────────────────────────────────────────────────

export interface CreateCategoryPayload {
  name: string;
  parentId?: string | null;
  icon?: string;
  color?: string;
  monthlyBudget?: string;
}
export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

// ── Transactions ────────────────────────────────────────────────────────────

export interface CreateTransactionPayload {
  accountId: string;
  categoryId?: string | null;
  type: TransactionType;
  amount: string;
  currency: string;
  occurredOn: string; // YYYY-MM-DD
  payee?: string;
  notes?: string;
}
export type UpdateTransactionPayload = Partial<CreateTransactionPayload>;

// ── Budgets ─────────────────────────────────────────────────────────────────

export interface CreateBudgetPayload {
  categoryId?: string | null;
  amount: string;
  period: BudgetPeriod;
  startsOn: string;
  endsOn?: string;
}
export type UpdateBudgetPayload = Partial<CreateBudgetPayload>;

// ── List / Query ────────────────────────────────────────────────────────────

export interface ListTransactionsParams {
  accountId?: string;
  categoryId?: string;
  from?: string;
  to?: string;
  cursor?: string;
  limit?: number;
}

export const financeApi = {
  // Accounts
  listAccounts: (signal?: AbortSignal) =>
    apiGet<FinanceAccount[]>('/finance/accounts', { signal }),
  createAccount: (payload: CreateAccountPayload) =>
    apiPost<FinanceAccount, CreateAccountPayload>('/finance/accounts', payload),
  updateAccount: (id: string, payload: UpdateAccountPayload) =>
    apiPatch<FinanceAccount, UpdateAccountPayload>(`/finance/accounts/${id}`, payload),
  archiveAccount: (id: string) => apiDelete<void>(`/finance/accounts/${id}`),

  // Categories
  listCategories: (signal?: AbortSignal) =>
    apiGet<FinanceCategory[]>('/finance/categories', { signal }),
  createCategory: (payload: CreateCategoryPayload) =>
    apiPost<FinanceCategory, CreateCategoryPayload>('/finance/categories', payload),
  updateCategory: (id: string, payload: UpdateCategoryPayload) =>
    apiPatch<FinanceCategory, UpdateCategoryPayload>(`/finance/categories/${id}`, payload),
  removeCategory: (id: string) => apiDelete<void>(`/finance/categories/${id}`),

  // Transactions
  listTransactions: (params: ListTransactionsParams = {}, signal?: AbortSignal) => {
    const q: Record<string, string> = {};
    if (params.accountId) q.accountId = params.accountId;
    if (params.categoryId) q.categoryId = params.categoryId;
    if (params.from) q.from = params.from;
    if (params.to) q.to = params.to;
    if (params.cursor) q.cursor = params.cursor;
    if (params.limit) q.limit = String(params.limit);
    return apiGet<{ items: FinanceTransaction[]; nextCursor: string | null }>(
      '/finance/transactions',
      { params: Object.keys(q).length ? q : undefined, signal },
    );
  },
  createTransaction: (payload: CreateTransactionPayload) =>
    apiPost<FinanceTransaction, CreateTransactionPayload>('/finance/transactions', payload),
  updateTransaction: (id: string, payload: UpdateTransactionPayload) =>
    apiPatch<FinanceTransaction, UpdateTransactionPayload>(`/finance/transactions/${id}`, payload),
  removeTransaction: (id: string) => apiDelete<void>(`/finance/transactions/${id}`),

  // Budgets
  listBudgets: (signal?: AbortSignal) =>
    apiGet<FinanceBudget[]>('/finance/budgets', { signal }),
  createBudget: (payload: CreateBudgetPayload) =>
    apiPost<FinanceBudget, CreateBudgetPayload>('/finance/budgets', payload),
  updateBudget: (id: string, payload: UpdateBudgetPayload) =>
    apiPatch<FinanceBudget, UpdateBudgetPayload>(`/finance/budgets/${id}`, payload),
  removeBudget: (id: string) => apiDelete<void>(`/finance/budgets/${id}`),

  // Analytics
  monthlyReport: (params: { from: string; to: string }, signal?: AbortSignal) =>
    apiGet<FinanceMonthlyReport>('/finance/reports/monthly', { params, signal }),
  categoryBreakdown: (
    params: { from: string; to: string; type?: TransactionType },
    signal?: AbortSignal,
  ) =>
    apiGet<FinanceCategoryBreakdown[]>('/finance/reports/category-breakdown', {
      params: { from: params.from, to: params.to, type: params.type ?? 'expense' },
      signal,
    }),
};
