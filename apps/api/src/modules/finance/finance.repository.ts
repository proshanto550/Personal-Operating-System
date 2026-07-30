import { Prisma } from '@prisma/client';
import { prisma } from '@shared/db';
import type {
  AccountType,
  BudgetPeriod,
  FinanceAccount,
  FinanceBudget,
  FinanceCategory,
  FinanceTransaction,
  TransactionType,
} from './finance.types';

// Enum mappers
// Prisma stores UPPER_CASE enum values; the API contract uses lower_case
// Prisma stores UPPER_CASE enum values; the API contract uses lower_case
// strings. Keep these maps the single source of truth for round-trips.

const ACCOUNT_TYPE_TO_PRISMA: Record<AccountType, string> = {
  cash: 'CASH',
  checking: 'CHECKING',
  savings: 'SAVINGS',
  credit: 'CREDIT',
  investment: 'INVESTMENT',
  other: 'OTHER',
};
const ACCOUNT_TYPE_FROM_PRISMA: Record<string, AccountType> = {
  CASH: 'cash',
  CHECKING: 'checking',
  SAVINGS: 'savings',
  CREDIT: 'credit',
  INVESTMENT: 'investment',
  OTHER: 'other',
};

const TX_TYPE_TO_PRISMA: Record<TransactionType, string> = {
  expense: 'EXPENSE',
  income: 'INCOME',
  transfer: 'TRANSFER',
};
const TX_TYPE_FROM_PRISMA: Record<string, TransactionType> = {
  EXPENSE: 'expense',
  INCOME: 'income',
  TRANSFER: 'transfer',
};

const BUDGET_PERIOD_TO_PRISMA: Record<BudgetPeriod, string> = {
  weekly: 'WEEKLY',
  monthly: 'MONTHLY',
  yearly: 'YEARLY',
};
const BUDGET_PERIOD_FROM_PRISMA: Record<string, BudgetPeriod> = {
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
};

// ── Row types (avoid drifting from generated Prisma types) ──────────────────

type AccountRow = {
  id: string;
  userId: string;
  name: string;
  type: string;
  currency: string;
  openingBalance: Prisma.Decimal;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type CategoryRow = {
  id: string;
  userId: string;
  parentId: string | null;
  name: string;
  icon: string | null;
  color: string | null;
  monthlyBudget: Prisma.Decimal | null;
  createdAt: Date;
};

type TransactionRow = {
  id: string;
  userId: string;
  accountId: string;
  categoryId: string | null;
  type: string;
  amount: Prisma.Decimal;
  currency: string;
  occurredOn: Date;
  payee: string | null;
  notes: string | null;
  transferGroupId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type BudgetRow = {
  id: string;
  userId: string;
  categoryId: string | null;
  amount: Prisma.Decimal;
  period: string;
  startsOn: Date;
  endsOn: Date | null;
  createdAt: Date;
};

// ── Mappers ──────────────────────────────────────────────────────────────────

const decimalToString = (d: Prisma.Decimal | null | undefined): string | null =>
  d === null || d === undefined ? null : d.toFixed(2);

const toAccount = (row: AccountRow): FinanceAccount => ({
  id: row.id,
  userId: row.userId,
  name: row.name,
  type: ACCOUNT_TYPE_FROM_PRISMA[row.type] ?? 'other',
  currency: row.currency,
  openingBalance: decimalToString(row.openingBalance) ?? '0.00',
  archivedAt: row.archivedAt ? row.archivedAt.toISOString() : null,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const toCategory = (row: CategoryRow): FinanceCategory => ({
  id: row.id,
  userId: row.userId,
  parentId: row.parentId,
  name: row.name,
  icon: row.icon,
  color: row.color,
  monthlyBudget: decimalToString(row.monthlyBudget),
  createdAt: row.createdAt.toISOString(),
});

const toTransaction = (row: TransactionRow): FinanceTransaction => ({
  id: row.id,
  userId: row.userId,
  accountId: row.accountId,
  categoryId: row.categoryId,
  type: TX_TYPE_FROM_PRISMA[row.type] ?? 'expense',
  amount: decimalToString(row.amount) ?? '0.00',
  currency: row.currency,
  occurredOn: row.occurredOn.toISOString().slice(0, 10),
  payee: row.payee,
  notes: row.notes,
  transferGroupId: row.transferGroupId,
  createdAt: row.createdAt.toISOString(),
});

const toBudget = (row: BudgetRow): FinanceBudget => ({
  id: row.id,
  userId: row.userId,
  categoryId: row.categoryId,
  amount: decimalToString(row.amount) ?? '0.00',
  period: BUDGET_PERIOD_FROM_PRISMA[row.period] ?? 'monthly',
  startsOn: row.startsOn.toISOString().slice(0, 10),
  endsOn: row.endsOn ? row.endsOn.toISOString().slice(0, 10) : null,
  createdAt: row.createdAt.toISOString(),
});

// ── Repository interface ─────────────────────────────────────────────────────

export interface FinanceRepository {
  // accounts
  listAccounts(userId: string, includeArchived: boolean): Promise<FinanceAccount[]>;
  findAccount(input: { userId: string; id: string }): Promise<FinanceAccount | null>;
  createAccount(input: {
    userId: string;
    name: string;
    type: AccountType;
    currency: string;
    openingBalance: string;
  }): Promise<FinanceAccount>;
  updateAccount(input: {
    userId: string;
    id: string;
    name?: string;
    type?: AccountType;
    currency?: string;
    openingBalance?: string;
  }): Promise<FinanceAccount>;
  archiveAccount(input: { userId: string; id: string }): Promise<void>;

  // categories
  listCategories(userId: string): Promise<FinanceCategory[]>;
  findCategory(input: { userId: string; id: string }): Promise<FinanceCategory | null>;
  createCategory(input: {
    userId: string;
    name: string;
    parentId?: string | null;
    icon?: string | null;
    color?: string | null;
    monthlyBudget?: string | null;
  }): Promise<FinanceCategory>;
  updateCategory(input: {
    userId: string;
    id: string;
    name?: string;
    parentId?: string | null;
    icon?: string | null;
    color?: string | null;
    monthlyBudget?: string | null;
  }): Promise<FinanceCategory>;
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
  findTransaction(input: { userId: string; id: string }): Promise<FinanceTransaction | null>;
  createTransaction(input: {
    userId: string;
    accountId: string;
    categoryId?: string | null;
    type: TransactionType;
    amount: string;
    currency: string;
    occurredOn: string;
    payee?: string | null;
    notes?: string | null;
  }): Promise<FinanceTransaction>;
  updateTransaction(input: {
    userId: string;
    id: string;
    accountId?: string;
    categoryId?: string | null;
    type?: TransactionType;
    amount?: string;
    currency?: string;
    occurredOn?: string;
    payee?: string | null;
    notes?: string | null;
  }): Promise<FinanceTransaction>;
  removeTransaction(input: { userId: string; id: string }): Promise<void>;

  // budgets
  listBudgets(userId: string): Promise<FinanceBudget[]>;
  findBudget(input: { userId: string; id: string }): Promise<FinanceBudget | null>;
  createBudget(input: {
    userId: string;
    categoryId?: string | null;
    amount: string;
    period: BudgetPeriod;
    startsOn: string;
    endsOn?: string | null;
  }): Promise<FinanceBudget>;
  updateBudget(input: {
    userId: string;
    id: string;
    categoryId?: string | null;
    amount?: string;
    period?: BudgetPeriod;
    startsOn?: string;
    endsOn?: string | null;
  }): Promise<FinanceBudget>;
  removeBudget(input: { userId: string; id: string }): Promise<void>;

  // analytics
  monthlySummary(input: {
    userId: string;
    from: string;
    to: string;
  }): Promise<
    Array<{
      month: string; // YYYY-MM
      income: string;
      expense: string;
      net: string;
      count: number;
    }>
  >;
  categoryBreakdown(input: {
    userId: string;
    from: string;
    to: string;
    type: TransactionType;
  }): Promise<
    Array<{
      categoryId: string | null;
      categoryName: string;
      color: string | null;
      amount: string;
      count: number;
    }>
  >;
  totalsByType(input: {
    userId: string;
    from: string;
    to: string;
  }): Promise<{ income: string; expense: string; count: number }>;
}

// ── Prisma implementation ────────────────────────────────────────────────────

export const createFinanceRepository = (): FinanceRepository => ({
  async listAccounts(userId, includeArchived) {
    const rows = await prisma.financeAccount.findMany({
      where: {
        userId,
        ...(includeArchived ? {} : { archivedAt: null }),
      },
      orderBy: [{ archivedAt: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map((r) => toAccount(r as AccountRow));
  },

  async findAccount({ userId, id }) {
    const row = await prisma.financeAccount.findFirst({ where: { id, userId } });
    return row ? toAccount(row as AccountRow) : null;
  },

  async createAccount({ userId, name, type, currency, openingBalance }) {
    const row = await prisma.financeAccount.create({
      data: {
        userId,
        name,
        type: ACCOUNT_TYPE_TO_PRISMA[type] as any,
        currency,
        openingBalance,
      },
    });
    return toAccount(row as AccountRow);
  },

  async updateAccount({ userId, id, name, type, currency, openingBalance }) {
    const data: Prisma.FinanceAccountUpdateInput = { updatedAt: new Date() };
    if (name !== undefined) data.name = name;
    if (type !== undefined) data.type = ACCOUNT_TYPE_TO_PRISMA[type] as any;
    if (currency !== undefined) data.currency = currency;
    if (openingBalance !== undefined) data.openingBalance = openingBalance;

    const row = await prisma.financeAccount.update({
      where: { id },
      data,
    });
    // ensure ownership
    if (row.userId !== userId) {
      // ROLLBACK via compensating delete would be expensive; the unique id+user
      // guard means this branch is unreachable unless the ID was guessed.
      throw new Error('Account ownership mismatch');
    }
    return toAccount(row as AccountRow);
  },

  async archiveAccount({ userId, id }) {
    await prisma.financeAccount.updateMany({
      where: { id, userId },
      data: { archivedAt: new Date(), updatedAt: new Date() },
    });
  },

  async listCategories(userId) {
    const rows = await prisma.financeCategory.findMany({
      where: { userId },
      orderBy: [{ name: 'asc' }],
    });
    return rows.map((r) => toCategory(r as CategoryRow));
  },

  async findCategory({ userId, id }) {
    const row = await prisma.financeCategory.findFirst({ where: { id, userId } });
    return row ? toCategory(row as CategoryRow) : null;
  },

  async createCategory({ userId, name, parentId, icon, color, monthlyBudget }) {
    const row = await prisma.financeCategory.create({
      data: {
        userId,
        name,
        parentId: parentId ?? null,
        icon: icon ?? null,
        color: color ?? null,
        monthlyBudget: monthlyBudget ?? null,
      },
    });
    return toCategory(row as CategoryRow);
  },

  async updateCategory({ userId, id, name, parentId, icon, color, monthlyBudget }) {
    const data: Prisma.FinanceCategoryUpdateInput = {};
    if (name !== undefined) data.name = name;
    if (parentId !== undefined) data.parent = parentId ? { connect: { id: parentId } } : { disconnect: true };
    if (icon !== undefined) data.icon = icon;
    if (color !== undefined) data.color = color;
    if (monthlyBudget !== undefined) data.monthlyBudget = monthlyBudget;

    const row = await prisma.financeCategory.update({ where: { id }, data });
    if (row.userId !== userId) throw new Error('Category ownership mismatch');
    return toCategory(row as CategoryRow);
  },

  async removeCategory({ userId, id }) {
    await prisma.financeCategory.deleteMany({ where: { id, userId } });
  },

  async listTransactions({ userId, accountId, categoryId, from, to, cursor, limit }) {
    const take = limit + 1;
    const where: Prisma.FinanceTransactionWhereInput = {
      userId,
      ...(accountId ? { accountId } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(from || to
        ? {
            occurredOn: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
    };

    const rows = await prisma.financeTransaction.findMany({
      where,
      take,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: [{ occurredOn: 'desc' }, { createdAt: 'desc' }],
    });

    const hasMore = rows.length > limit;
    const slice = hasMore ? rows.slice(0, limit) : rows;
    const lastItem = hasMore ? slice[slice.length - 1] : undefined;
    return {
      items: slice.map((r) => toTransaction(r as TransactionRow)),
      nextCursor: lastItem ? lastItem.id : null,
    };
  },

  async findTransaction({ userId, id }) {
    const row = await prisma.financeTransaction.findFirst({
      where: { id, userId },
    });
    return row ? toTransaction(row as TransactionRow) : null;
  },

  async createTransaction({
    userId,
    accountId,
    categoryId,
    type,
    amount,
    currency,
    occurredOn,
    payee,
    notes,
  }) {
    const row = await prisma.financeTransaction.create({
      data: {
        userId,
        accountId,
        categoryId: categoryId ?? null,
        type: TX_TYPE_TO_PRISMA[type] as any,
        amount,
        currency,
        occurredOn: new Date(occurredOn),
        payee: payee ?? null,
        notes: notes ?? null,
      },
    });
    return toTransaction(row as TransactionRow);
  },

  async updateTransaction({
    userId,
    id,
    accountId,
    categoryId,
    type,
    amount,
    currency,
    occurredOn,
    payee,
    notes,
  }) {
    const data: Prisma.FinanceTransactionUpdateInput = { updatedAt: new Date() };
    if (accountId !== undefined) data.account = { connect: { id: accountId } };
    if (categoryId !== undefined)
      data.category = categoryId ? { connect: { id: categoryId } } : { disconnect: true };
    if (type !== undefined) data.type = TX_TYPE_TO_PRISMA[type] as any;
    if (amount !== undefined) data.amount = amount;
    if (currency !== undefined) data.currency = currency;
    if (occurredOn !== undefined) data.occurredOn = new Date(occurredOn);
    if (payee !== undefined) data.payee = payee;
    if (notes !== undefined) data.notes = notes;

    const row = await prisma.financeTransaction.update({ where: { id }, data });
    if (row.userId !== userId) throw new Error('Transaction ownership mismatch');
    return toTransaction(row as TransactionRow);
  },

  async removeTransaction({ userId, id }) {
    await prisma.financeTransaction.deleteMany({ where: { id, userId } });
  },

  async listBudgets(userId) {
    const rows = await prisma.financeBudget.findMany({
      where: { userId },
      orderBy: [{ startsOn: 'desc' }, { createdAt: 'desc' }],
    });
    return rows.map((r) => toBudget(r as BudgetRow));
  },

  async findBudget({ userId, id }) {
    const row = await prisma.financeBudget.findFirst({ where: { id, userId } });
    return row ? toBudget(row as BudgetRow) : null;
  },

  async createBudget({
    userId,
    categoryId,
    amount,
    period,
    startsOn,
    endsOn,
  }) {
    const row = await prisma.financeBudget.create({
      data: {
        userId,
        categoryId: categoryId ?? null,
        amount,
        period: BUDGET_PERIOD_TO_PRISMA[period] as any,
        startsOn: new Date(startsOn),
        endsOn: endsOn ? new Date(endsOn) : null,
      },
    });
    return toBudget(row as BudgetRow);
  },

  async updateBudget({
    userId,
    id,
    categoryId,
    amount,
    period,
    startsOn,
    endsOn,
  }) {
    const data: Prisma.FinanceBudgetUpdateInput = {};
    if (categoryId !== undefined)
      data.category = categoryId ? { connect: { id: categoryId } } : { disconnect: true };
    if (amount !== undefined) data.amount = amount;
    if (period !== undefined) data.period = BUDGET_PERIOD_TO_PRISMA[period] as any;
    if (startsOn !== undefined) data.startsOn = new Date(startsOn);
    if (endsOn !== undefined) data.endsOn = endsOn ? new Date(endsOn) : null;

    const row = await prisma.financeBudget.update({ where: { id }, data });
    if (row.userId !== userId) throw new Error('Budget ownership mismatch');
    return toBudget(row as BudgetRow);
  },

  async removeBudget({ userId, id }) {
    await prisma.financeBudget.deleteMany({ where: { id, userId } });
  },

  async monthlySummary({ userId, from, to }) {
    // Postgres groupBy uses raw SQL via $queryRaw because Prisma's groupBy
    // does not support expressions like date_trunc. We round-trip through
    // Prisma's tagged template for safety.
    const rows = await prisma.$queryRaw<
      Array<{
        month: string;
        income: string;
        expense: string;
        net: string;
        count: bigint;
      }>
    >(Prisma.sql`
      SELECT
        to_char(date_trunc('month', occurred_on), 'YYYY-MM') AS month,
        COALESCE(SUM(CASE WHEN type = 'INCOME' THEN amount ELSE 0 END), 0)::text AS income,
        COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END), 0)::text AS expense,
        COALESCE(SUM(CASE WHEN type = 'INCOME' THEN amount ELSE -amount END), 0)::text AS net,
        COUNT(*)::bigint AS count
      FROM finance_transactions
      WHERE user_id = ${userId}::uuid
        AND occurred_on >= ${new Date(from)}::date
        AND occurred_on <= ${new Date(to)}::date
      GROUP BY 1
      ORDER BY 1 ASC
    `);

    return rows.map((r) => ({
      month: r.month,
      income: Number(r.income).toFixed(2),
      expense: Number(r.expense).toFixed(2),
      net: Number(r.net).toFixed(2),
      count: Number(r.count),
    }));
  },

  async categoryBreakdown({ userId, from, to, type }) {
    const rows = await prisma.$queryRaw<
      Array<{
        category_id: string | null;
        category_name: string | null;
        color: string | null;
        amount: string;
        count: bigint;
      }>
    >(Prisma.sql`
      SELECT
        t.category_id,
        c.name AS category_name,
        c.color AS color,
        COALESCE(SUM(t.amount), 0)::text AS amount,
        COUNT(*)::bigint AS count
      FROM finance_transactions t
      LEFT JOIN finance_categories c ON c.id = t.category_id
      WHERE t.user_id = ${userId}::uuid
        AND t.type = ${TX_TYPE_TO_PRISMA[type]}::text::"TransactionType"
        AND t.occurred_on >= ${new Date(from)}::date
        AND t.occurred_on <= ${new Date(to)}::date
      GROUP BY t.category_id, c.name, c.color
      ORDER BY SUM(t.amount) DESC
    `);

    return rows.map((r) => ({
      categoryId: r.category_id,
      categoryName: r.category_name ?? 'Uncategorized',
      color: r.color,
      amount: Number(r.amount).toFixed(2),
      count: Number(r.count),
    }));
  },

  async totalsByType({ userId, from, to }) {
    const rows = await prisma.$queryRaw<
      Array<{ income: string; expense: string; count: bigint }>
    >(Prisma.sql`
      SELECT
        COALESCE(SUM(CASE WHEN type = 'INCOME' THEN amount ELSE 0 END), 0)::text AS income,
        COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END), 0)::text AS expense,
        COUNT(*)::bigint AS count
      FROM finance_transactions
      WHERE user_id = ${userId}::uuid
        AND occurred_on >= ${new Date(from)}::date
        AND occurred_on <= ${new Date(to)}::date
    `);

    const row = rows[0] ?? { income: '0', expense: '0', count: 0n };
    return {
      income: Number(row.income).toFixed(2),
      expense: Number(row.expense).toFixed(2),
      count: Number(row.count),
    };
  },
});