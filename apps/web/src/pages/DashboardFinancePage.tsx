import { useMemo, useState } from 'react';
import {
  useAccounts,
  useBudgets,
  useCategoryBreakdown,
  useCategories,
  useMonthlyReport,
  useTransactions,
} from '@/modules/finance';
import {
  BudgetCard,
  CategoryPieChart,
  CreateTransactionDialog,
  FinanceKPI,
  MonthlyTrendChart,
  TransactionTable,
  buildCategorySpendMap,
  formatMoney,
  monthEndIso,
  monthStartIso,
} from '@/components/finance';
import { DashboardPageHeader } from './DashboardPageHeader';

export function DashboardFinancePage() {
  const [createOpen, setCreateOpen] = useState(false);

  // Date window for analytics: last 6 months up to today.
  const from = useMemo(() => monthStartIso(5), []);
  const to = useMemo(() => monthEndIso(), []);

  const accountsQ = useAccounts();
  const categoriesQ = useCategories();
  const budgetsQ = useBudgets();
  const transactionsQ = useTransactions({ from, to, limit: 50 });
  const monthlyQ = useMonthlyReport(from, to);
  const breakdownQ = useCategoryBreakdown(from, to, 'expense');

  const accounts = accountsQ.data ?? [];
  const categories = categoriesQ.data ?? [];
  const budgets = budgetsQ.data ?? [];
  const transactions = transactionsQ.data?.items ?? [];
  const monthlyReport = monthlyQ.data;
  const breakdown = breakdownQ.data ?? [];

  const currency = accounts[0]?.currency ?? 'USD';
  const totals = monthlyReport?.totals;
  const months = monthlyReport?.months ?? [];

  const spendByCategory = useMemo(
    () => buildCategorySpendMap(breakdown),
    [breakdown],
  );

  const loading =
    accountsQ.isLoading ||
    categoriesQ.isLoading ||
    transactionsQ.isLoading ||
    monthlyQ.isLoading;

  const hasSetup = accounts.length > 0;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Finance"
        subtitle="Track income, expenses, and budgets across accounts — see your monthly cashflow and category breakdowns at a glance."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            disabled={!hasSetup}
            title={hasSetup ? 'Log a transaction' : 'Create an account first'}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2.5 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
          >
            + Log transaction
          </button>
        }
      />

      {/* KPI strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <FinanceKPI
          label="Income"
          value={totals?.income ?? '0.00'}
          currency={currency}
          loading={monthlyQ.isLoading}
          tone="emerald"
        />
        <FinanceKPI
          label="Expense"
          value={totals?.expense ?? '0.00'}
          currency={currency}
          loading={monthlyQ.isLoading}
          tone="rose"
        />
        <FinanceKPI
          label="Net"
          value={totals?.net ?? '0.00'}
          currency={currency}
          loading={monthlyQ.isLoading}
          tone={totals && Number(totals.net) < 0 ? 'rose' : 'indigo'}
        />
        <FinanceKPI
          label="Savings rate"
          value={
            totals
              ? `${totals.savingsRate >= 0 ? '' : '−'}${Math.abs(totals.savingsRate).toFixed(1)}%`
              : '0%'
          }
          loading={monthlyQ.isLoading}
          tone={totals && totals.savingsRate < 0 ? 'rose' : 'emerald'}
          hint={
            totals ? `${totals.transactionCount} transactions` : undefined
          }
        />
      </section>

      {/* Getting-started empty state */}
      {!loading && !hasSetup ? (
        <SetupEmpty />
      ) : (
        <>
          {/* Trend + Breakdown */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 lg:col-span-3">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Monthly trend
                </h3>
                <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Last 6 months
                </span>
              </div>
              <MonthlyTrendChart months={months} currency={currency} />
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 lg:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Expense breakdown
                </h3>
                <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Last 6 months
                </span>
              </div>
              <CategoryPieChart data={breakdown} currency={currency} type="expense" />
            </div>
          </section>

          {/* Recent transactions */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Recent transactions
              </h3>
              <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {transactions.length} entries
              </span>
            </div>
            <TransactionTable
              transactions={transactions}
              categories={categories}
              accounts={accounts.map((a) => ({ id: a.id, name: a.name }))}
              loading={transactionsQ.isLoading}
              emptyAction={
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  + Log your first transaction
                </button>
              }
            />
          </section>

          {/* Budgets */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Budgets
              </h3>
              <BudgetHeaderMeta budgets={budgets} />
            </div>
            {budgets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                No budgets yet. Categorize your expenses and set monthly limits
                to keep an eye on spend.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {budgets.map((b) => (
                  <BudgetCard
                    key={b.id}
                    budget={b}
                    categories={categories}
                    spent={
                      b.categoryId !== null ? spendByCategory[b.categoryId] : undefined
                    }
                    onDelete={undefined /* hook up if/when needed */}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Accounts summary */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Accounts
              </h3>
              <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {accounts.length} active
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {accounts.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {a.name}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {a.type}
                    </span>
                  </div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                    {formatMoney(a.openingBalance, a.currency)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <CreateTransactionDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        accounts={accounts}
        categories={categories}
        defaultCurrency={currency}
      />
    </div>
  );
}

function SetupEmpty() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M3 7a2 2 0 0 1 2-2h14v4" />
          <path d="M3 7v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9H5a2 2 0 0 1-2-2z" />
          <circle cx="16" cy="14" r="1.5" fill="currentColor" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">
        Start with one account
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        Create a cash or checking account, add a category, then log a transaction.
        Your ledger fills in automatically from there.
      </p>
    </div>
  );
}

function BudgetHeaderMeta({
  budgets,
}: {
  budgets: Array<{ amount: string; period: string }>;
}) {
  if (budgets.length === 0) return null;
  const total = budgets.reduce((acc, b) => acc + Number(b.amount), 0);
  return (
    <span className="text-[11px] tabular-nums uppercase tracking-wider text-slate-500 dark:text-slate-400">
      {formatMoney(String(total))} planned
    </span>
  );
}

