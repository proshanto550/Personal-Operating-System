import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  type CreateAccountPayload,
  type CreateBudgetPayload,
  type CreateCategoryPayload,
  type CreateTransactionPayload,
  type ListTransactionsParams,
  type UpdateAccountPayload,
  type UpdateBudgetPayload,
  type UpdateCategoryPayload,
  type UpdateTransactionPayload,
  financeApi,
} from './financeApi';

// ── Query keys ───────────────────────────────────────────────────────────────

export const financeKeys = {
  all: ['finance'] as const,
  accounts: () => [...financeKeys.all, 'accounts'] as const,
  categories: () => [...financeKeys.all, 'categories'] as const,
  transactions: (params?: ListTransactionsParams) =>
    [...financeKeys.all, 'transactions', params ?? {}] as const,
  budgets: () => [...financeKeys.all, 'budgets'] as const,
  monthlyReport: (from: string, to: string) =>
    [...financeKeys.all, 'monthlyReport', from, to] as const,
  categoryBreakdown: (from: string, to: string, type: 'income' | 'expense') =>
    [...financeKeys.all, 'categoryBreakdown', from, to, type] as const,
};

// ── Accounts ────────────────────────────────────────────────────────────────

export function useAccounts() {
  return useQuery({
    queryKey: financeKeys.accounts(),
    queryFn: ({ signal }) => financeApi.listAccounts(signal),
  });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAccountPayload) => financeApi.createAccount(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.accounts() });
    },
  });
}

export function useUpdateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAccountPayload }) =>
      financeApi.updateAccount(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.accounts() });
    },
  });
}

export function useArchiveAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => financeApi.archiveAccount(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.accounts() });
    },
  });
}

// ── Categories ──────────────────────────────────────────────────────────────

export function useCategories() {
  return useQuery({
    queryKey: financeKeys.categories(),
    queryFn: ({ signal }) => financeApi.listCategories(signal),
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCategoryPayload) => financeApi.createCategory(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.categories() });
    },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCategoryPayload }) =>
      financeApi.updateCategory(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.categories() });
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => financeApi.removeCategory(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.categories() });
    },
  });
}

// ── Transactions ────────────────────────────────────────────────────────────

export function useTransactions(params: ListTransactionsParams = {}) {
  return useQuery({
    queryKey: financeKeys.transactions(params),
    queryFn: ({ signal }) => financeApi.listTransactions(params, signal),
  });
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTransactionPayload) => financeApi.createTransaction(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTransactionPayload }) =>
      financeApi.updateTransaction(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => financeApi.removeTransaction(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.all });
    },
  });
}

// ── Budgets ─────────────────────────────────────────────────────────────────

export function useBudgets() {
  return useQuery({
    queryKey: financeKeys.budgets(),
    queryFn: ({ signal }) => financeApi.listBudgets(signal),
  });
}

export function useCreateBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBudgetPayload) => financeApi.createBudget(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.budgets() });
    },
  });
}

export function useUpdateBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBudgetPayload }) =>
      financeApi.updateBudget(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.budgets() });
    },
  });
}

export function useDeleteBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => financeApi.removeBudget(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: financeKeys.budgets() });
    },
  });
}

// ── Analytics ───────────────────────────────────────────────────────────────

export function useMonthlyReport(from: string, to: string) {
  return useQuery({
    queryKey: financeKeys.monthlyReport(from, to),
    queryFn: ({ signal }) => financeApi.monthlyReport({ from, to }, signal),
    enabled: Boolean(from && to),
  });
}

export function useCategoryBreakdown(
  from: string,
  to: string,
  type: 'income' | 'expense' = 'expense',
) {
  return useQuery({
    queryKey: financeKeys.categoryBreakdown(from, to, type),
    queryFn: ({ signal }) => financeApi.categoryBreakdown({ from, to, type }, signal),
    enabled: Boolean(from && to),
  });
}