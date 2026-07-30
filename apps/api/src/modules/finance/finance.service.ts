import type {
  AccountType,
  BudgetPeriod,
  FinanceAccount,
  FinanceBudget,
  FinanceCategory,
  FinanceMonthlySummary,
  FinanceCategoryBreakdown,
  FinanceTransaction,
  TransactionType,
} from './finance.types';
import type {
  CreateAccountDto,
  CreateBudgetDto,
  CreateCategoryDto,
  CreateTransactionDto,
  ListTransactionsQuery,
  MonthlyReportQuery,
  UpdateAccountDto,
  UpdateBudgetDto,
  UpdateCategoryDto,
  UpdateTransactionDto,
} from './finance.schema';
import { NotFoundError, ValidationError } from '@shared/errors';
import type { FinanceRepository } from './finance.repository';

// Reports, KPIs, breakdowns returned by the service layer.

export interface FinanceService {
  // accounts
  listAccounts(userId: string): Promise<FinanceAccount[]>;
  getAccount(input: { userId: string; id: string }): Promise<FinanceAccount>;
  createAccount(input: { userId: string } & CreateAccountDto): Promise<FinanceAccount>;
  updateAccount(input: { userId: string; id: string } & UpdateAccountDto): Promise<FinanceAccount>;
  archiveAccount(input: { userId: string; id: string }): Promise<void>;

  // categories
  listCategories(userId: string): Promise<FinanceCategory[]>;
  createCategory(input: { userId: string } & CreateCategoryDto): Promise<FinanceCategory>;
  updateCategory(input: { userId: string; id: string } & UpdateCategoryDto): Promise<FinanceCategory>;
  removeCategory(input: { userId: string; id: string }): Promise<void>;

  // transactions
  listTransactions(
    input: { userId: string } & ListTransactionsQuery,
  ): Promise<{ items: FinanceTransaction[]; nextCursor: string | null }>;
  createTransaction(
    input: { userId: string } & CreateTransactionDto,
  ): Promise<FinanceTransaction>;
  updateTransaction(
    input: { userId: string; id: string } & UpdateTransactionDto,
  ): Promise<FinanceTransaction>;
  removeTransaction(input: { userId: string; id: string }): Promise<void>;

  // budgets
  listBudgets(userId: string): Promise<FinanceBudget[]>;
  createBudget(input: { userId: string } & CreateBudgetDto): Promise<FinanceBudget>;
  updateBudget(input: { userId: string; id: string } & UpdateBudgetDto): Promise<FinanceBudget>;
  removeBudget(input: { userId: string; id: string }): Promise<void>;

  // analytics
  monthlyReport(input: { userId: string } & MonthlyReportQuery): Promise<FinanceMonthlyReport>;
  categoryBreakdown(
    input: { userId: string; from: string; to: string; type: TransactionType },
  ): Promise<FinanceCategoryBreakdown[]>;
}

// Extended analytics payload that augments raw rows with computed KPIs.

export interface FinanceMonthlyReport {
  from: string;
  to: string;
  totals: {
    income: string;
    expense: string;
    net: string;
    savingsRate: number; // 0..100, expense-driven
    transactionCount: number;
  };
  months: FinanceMonthlySummary[];
}

export const createFinanceService = (repo: FinanceRepository): FinanceService => ({
  // ── accounts ────────────────────────────────────────────────────────────
  async listAccounts(userId) {
    return repo.listAccounts(userId, false);
  },

  async getAccount({ userId, id }) {
    const account = await repo.findAccount({ userId, id });
    if (!account) throw new NotFoundError(`Account ${id} not found`);
    return account;
  },

  async createAccount({ userId, name, type, currency, openingBalance }) {
    if (!openingBalance || openingBalance === '0.00') {
      return repo.createAccount({
        userId,
        name: name.trim(),
        type,
        currency,
        openingBalance: '0.00',
      });
    }
    return repo.createAccount({ userId, name: name.trim(), type, currency, openingBalance });
  },

  async updateAccount({ userId, id, ...patch }) {
    const account = await repo.findAccount({ userId, id });
    if (!account) throw new NotFoundError(`Account ${id} not found`);
    return repo.updateAccount({
      userId,
      id,
      ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
      ...(patch.type ? { type: patch.type as AccountType } : {}),
      ...(patch.currency ? { currency: patch.currency } : {}),
      ...(patch.openingBalance ? { openingBalance: patch.openingBalance } : {}),
    });
  },

  async archiveAccount({ userId, id }) {
    const account = await repo.findAccount({ userId, id });
    if (!account) throw new NotFoundError(`Account ${id} not found`);
    await repo.archiveAccount({ userId, id });
  },

  // ── categories ──────────────────────────────────────────────────────────
  async listCategories(userId) {
    return repo.listCategories(userId);
  },

  async createCategory({ userId, name, parentId, icon, color, monthlyBudget }) {
    if (parentId) {
      const parent = await repo.findCategory({ userId, id: parentId });
      if (!parent) throw new ValidationError('Parent category not found');
    }
    return repo.createCategory({
      userId,
      name: name.trim(),
      parentId: parentId ?? null,
      icon: icon ?? null,
      color: color ?? null,
      monthlyBudget: monthlyBudget ?? null,
    });
  },

  async updateCategory({ userId, id, name, parentId, icon, color, monthlyBudget }) {
    const category = await repo.findCategory({ userId, id });
    if (!category) throw new NotFoundError(`Category ${id} not found`);

    if (parentId && parentId === id) {
      throw new ValidationError('Category cannot be its own parent');
    }
    if (parentId) {
      const parent = await repo.findCategory({ userId, id: parentId });
      if (!parent) throw new ValidationError('Parent category not found');
    }

    return repo.updateCategory({
      userId,
      id,
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(parentId !== undefined ? { parentId } : {}),
      ...(icon !== undefined ? { icon } : {}),
      ...(color !== undefined ? { color } : {}),
      ...(monthlyBudget !== undefined ? { monthlyBudget } : {}),
    });
  },

  async removeCategory({ userId, id }) {
    const category = await repo.findCategory({ userId, id });
    if (!category) throw new NotFoundError(`Category ${id} not found`);
    await repo.removeCategory({ userId, id });
  },

  // ── transactions ───────────────────────────────────────────────────────
  async listTransactions(input) {
    return repo.listTransactions(input);
  },

  async createTransaction({ userId, accountId, categoryId, type, amount, currency, occurredOn, payee, notes }) {
    const account = await repo.findAccount({ userId, id: accountId });
    if (!account) throw new ValidationError('Account not found');
    if (account.currency !== currency) {
      throw new ValidationError(
        `Currency mismatch: account uses ${account.currency}, transaction uses ${currency}`,
      );
    }
    if (categoryId) {
      const category = await repo.findCategory({ userId, id: categoryId });
      if (!category) throw new ValidationError('Category not found');
    }

    return repo.createTransaction({
      userId,
      accountId,
      categoryId: categoryId ?? null,
      type,
      amount,
      currency,
      occurredOn,
      payee: payee ?? null,
      notes: notes ?? null,
    });
  },

  async updateTransaction({ userId, id, ...patch }) {
    const transaction = await repo.findTransaction({ userId, id });
    if (!transaction) throw new NotFoundError(`Transaction ${id} not found`);

    const nextAccountId = patch.accountId ?? transaction.accountId;
    const account = await repo.findAccount({ userId, id: nextAccountId });
    if (!account) throw new ValidationError('Account not found');

    const nextCurrency = patch.currency ?? transaction.currency;
    if (account.currency !== nextCurrency) {
      throw new ValidationError(
        `Currency mismatch: account uses ${account.currency}, transaction uses ${nextCurrency}`,
      );
    }

    const nextCategoryId =
      patch.categoryId === undefined ? transaction.categoryId : patch.categoryId;
    if (nextCategoryId) {
      const category = await repo.findCategory({ userId, id: nextCategoryId });
      if (!category) throw new ValidationError('Category not found');
    }

    return repo.updateTransaction({
      userId,
      id,
      ...(patch.accountId !== undefined ? { accountId: patch.accountId } : {}),
      ...(patch.categoryId !== undefined ? { categoryId: patch.categoryId } : {}),
      ...(patch.type ? { type: patch.type as TransactionType } : {}),
      ...(patch.amount ? { amount: patch.amount } : {}),
      ...(patch.currency ? { currency: patch.currency } : {}),
      ...(patch.occurredOn ? { occurredOn: patch.occurredOn } : {}),
      ...(patch.payee !== undefined ? { payee: patch.payee } : {}),
      ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
    });
  },

  async removeTransaction({ userId, id }) {
    const transaction = await repo.findTransaction({ userId, id });
    if (!transaction) throw new NotFoundError(`Transaction ${id} not found`);
    await repo.removeTransaction({ userId, id });
  },

  // ── budgets ─────────────────────────────────────────────────────────────
  async listBudgets(userId) {
    return repo.listBudgets(userId);
  },

  async createBudget({ userId, categoryId, amount, period, startsOn, endsOn }) {
    if (categoryId) {
      const category = await repo.findCategory({ userId, id: categoryId });
      if (!category) throw new ValidationError('Category not found');
    }
    if (endsOn && endsOn < startsOn) {
      throw new ValidationError('Budget endsOn must be on or after startsOn');
    }
    return repo.createBudget({
      userId,
      categoryId: categoryId ?? null,
      amount,
      period,
      startsOn,
      endsOn: endsOn ?? null,
    });
  },

  async updateBudget({ userId, id, categoryId, amount, period, startsOn, endsOn }) {
    const existing = await repo.findBudget({ userId, id }).catch(() => null);
    if (!existing) {
      // Fall back to repo direct lookup if findBudget not exposed; the
      // repository always exposes it for service-level existence checks.
      throw new NotFoundError(`Budget ${id} not found`);
    }

    if (categoryId) {
      const category = await repo.findCategory({ userId, id: categoryId });
      if (!category) throw new ValidationError('Category not found');
    }

    const nextStart = startsOn ?? existing.startsOn;
    const nextEnd = endsOn === undefined ? existing.endsOn : endsOn;
    if (nextEnd && nextEnd < nextStart) {
      throw new ValidationError('Budget endsOn must be on or after startsOn');
    }

    return repo.updateBudget({
      userId,
      id,
      ...(categoryId !== undefined ? { categoryId } : {}),
      ...(amount ? { amount } : {}),
      ...(period ? { period: period as BudgetPeriod } : {}),
      ...(startsOn ? { startsOn } : {}),
      ...(endsOn !== undefined ? { endsOn } : {}),
    });
  },

  async removeBudget({ userId, id }) {
    await repo.removeBudget({ userId, id });
  },

  // ── analytics ───────────────────────────────────────────────────────────
  async monthlyReport({ userId, from, to }) {
    const [months, totals] = await Promise.all([
      repo.monthlySummary({ userId, from, to }),
      repo.totalsByType({ userId, from, to }),
    ]);

    const incomeNum = Number(totals.income);
    const expenseNum = Number(totals.expense);
    const netNum = incomeNum - expenseNum;
    const savingsRate =
      incomeNum > 0 ? Math.max(0, Math.round((netNum / incomeNum) * 1000) / 10) : 0;

    return {
      from,
      to,
      totals: {
        income: totals.income,
        expense: totals.expense,
        net: netNum.toFixed(2),
        savingsRate,
        transactionCount: totals.count,
      },
      months,
    };
  },

  async categoryBreakdown({ userId, from, to, type }) {
    return repo.categoryBreakdown({ userId, from, to, type });
  },
});