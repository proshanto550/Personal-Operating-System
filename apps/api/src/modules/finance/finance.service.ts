import type { FinanceRepository } from './finance.repository';
import type {
  FinanceAccount,
  FinanceBudget,
  FinanceCategory,
  FinanceTransaction,
} from './finance.types';
import type {
  CreateAccountDto,
  CreateBudgetDto,
  CreateCategoryDto,
  CreateTransactionDto,
  ListTransactionsQuery,
  UpdateAccountDto,
} from './finance.schema';

export interface FinanceService {
  // accounts
  listAccounts(userId: string): Promise<FinanceAccount[]>;
  createAccount(input: { userId: string } & CreateAccountDto): Promise<FinanceAccount>;
  updateAccount(input: { userId: string; id: string } & UpdateAccountDto): Promise<FinanceAccount>;
  archiveAccount(input: { userId: string; id: string }): Promise<void>;

  // categories
  listCategories(userId: string): Promise<FinanceCategory[]>;
  createCategory(input: { userId: string } & CreateCategoryDto): Promise<FinanceCategory>;
  updateCategory(input: { userId: string; id: string } & Partial<FinanceCategory>): Promise<FinanceCategory>;
  removeCategory(input: { userId: string; id: string }): Promise<void>;

  // transactions
  listTransactions(input: { userId: string } & ListTransactionsQuery): Promise<{ items: FinanceTransaction[]; nextCursor: string | null }>;
  createTransaction(input: { userId: string } & CreateTransactionDto): Promise<FinanceTransaction>;
  updateTransaction(input: { userId: string; id: string } & Partial<FinanceTransaction>): Promise<FinanceTransaction>;
  removeTransaction(input: { userId: string; id: string }): Promise<void>;

  // budgets
  listBudgets(userId: string): Promise<FinanceBudget[]>;
  createBudget(input: { userId: string } & CreateBudgetDto): Promise<FinanceBudget>;
  removeBudget(input: { userId: string; id: string }): Promise<void>;
}

export const createFinanceService = (_repo: FinanceRepository): FinanceService => {
  throw new Error('finance.service not implemented');
};