import type {
  FinanceAccount,
  FinanceBudget,
  FinanceCategory,
  FinanceTransaction,
} from './finance.types';

export interface FinanceRepository {
  // accounts
  listAccounts(userId: string): Promise<FinanceAccount[]>;
  findAccount(input: { userId: string; id: string }): Promise<FinanceAccount | null>;
  createAccount(input: { userId: string } & Omit<FinanceAccount, 'id' | 'userId' | 'archivedAt' | 'createdAt' | 'updatedAt'>): Promise<FinanceAccount>;
  updateAccount(input: { userId: string; id: string } & Partial<FinanceAccount>): Promise<FinanceAccount>;
  archiveAccount(input: { userId: string; id: string }): Promise<void>;

  // categories
  listCategories(userId: string): Promise<FinanceCategory[]>;
  createCategory(input: { userId: string } & Omit<FinanceCategory, 'id' | 'userId' | 'createdAt'>): Promise<FinanceCategory>;
  updateCategory(input: { userId: string; id: string } & Partial<FinanceCategory>): Promise<FinanceCategory>;
  removeCategory(input: { userId: string; id: string }): Promise<void>;

  // transactions
  listTransactions(input: {
    userId: string;
    accountId?: string;
    categoryId?: string;
    from?: string;
    to?: string;
    cursor?: string;
    limit: number;
  }): Promise<{ items: FinanceTransaction[]; nextCursor: string | null }>;
  createTransaction(input: { userId: string } & Omit<FinanceTransaction, 'id' | 'userId' | 'transferGroupId' | 'createdAt'>): Promise<FinanceTransaction>;
  updateTransaction(input: { userId: string; id: string } & Partial<FinanceTransaction>): Promise<FinanceTransaction>;
  removeTransaction(input: { userId: string; id: string }): Promise<void>;

  // budgets
  listBudgets(userId: string): Promise<FinanceBudget[]>;
  createBudget(input: { userId: string } & Omit<FinanceBudget, 'id' | 'userId' | 'createdAt'>): Promise<FinanceBudget>;
  removeBudget(input: { userId: string; id: string }): Promise<void>;
}

export const createFinanceRepository = (): FinanceRepository => {
  throw new Error('finance.repository not implemented');
};