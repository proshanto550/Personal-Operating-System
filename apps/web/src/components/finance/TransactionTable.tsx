import clsx from 'clsx';
import { useMemo, useState } from 'react';
import type {
  FinanceCategory,
  FinanceTransaction,
  TransactionType,
} from '@/modules/finance';
import { formatDate, formatMoney } from './format';

interface TransactionTableProps {
  transactions: FinanceTransaction[];
  categories: FinanceCategory[];
  accounts?: Array<{ id: string; name: string }>;
  loading?: boolean;
  emptyAction?: React.ReactNode;
}

type SortKey = 'date' | 'amount' | 'payee';
type SortDir = 'asc' | 'desc';

const TYPE_STYLES: Record<TransactionType, string> = {
  expense:
    'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900',
  income:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900',
  transfer:
    'bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:ring-indigo-900',
};

export function TransactionTable({
  transactions,
  categories,
  accounts,
  loading,
  emptyAction,
}: TransactionTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const categoryMap = useMemo(() => {
    const m = new Map<string, FinanceCategory>();
    for (const c of categories) m.set(c.id, c);
    return m;
  }, [categories]);

  const accountMap = useMemo(() => {
    const m = new Map<string, { id: string; name: string }>();
    for (const a of accounts ?? []) m.set(a.id, a);
    return m;
  }, [accounts]);

  const sorted = useMemo(() => {
    const copy = [...transactions];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'date') {
        cmp = a.occurredOn.localeCompare(b.occurredOn);
      } else if (sortKey === 'amount') {
        const av = Number(a.amount);
        const bv = Number(b.amount);
        cmp = av - bv;
      } else {
        cmp = (a.payee ?? '').localeCompare(b.payee ?? '');
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [transactions, sortKey, sortDir]);

  const onSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(k);
      setSortDir(k === 'date' ? 'desc' : 'asc');
    }
  };

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-12 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"
          />
        ))}
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
          No transactions yet
        </p>
        <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
          Log a payment, a paycheck, or a transfer between accounts to start
          building your ledger.
        </p>
        {emptyAction ? <div className="mt-4">{emptyAction}</div> : null}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="hidden grid-cols-12 gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400 sm:grid">
        <SortHeader label="Date" k="date" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="col-span-2" />
        <SortHeader label="Payee" k="payee" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="col-span-3" />
        <div className="col-span-2">Category</div>
        <div className="col-span-2">Account</div>
        <div className="col-span-1">Type</div>
        <SortHeader label="Amount" k="amount" sortKey={sortKey} sortDir={sortDir} onSort={onSort} className="col-span-2 justify-end" />
      </div>

      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {sorted.map((tx) => {
          const category =
            tx.categoryId !== null ? categoryMap.get(tx.categoryId) ?? null : null;
          const account = accountMap.get(tx.accountId);
          const isExpense = tx.type === 'expense';
          return (
            <li
              key={tx.id}
              className="grid grid-cols-12 gap-3 px-4 py-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <div className="col-span-6 whitespace-nowrap text-slate-600 sm:col-span-2 dark:text-slate-300">
                {formatDate(tx.occurredOn)}
              </div>
              <div className="col-span-6 truncate font-medium text-slate-800 sm:col-span-3 dark:text-slate-100">
                {tx.payee || (
                  <span className="italic text-slate-400">No payee</span>
                )}
                {tx.notes ? (
                  <div className="truncate text-xs font-normal text-slate-500 dark:text-slate-400">
                    {tx.notes}
                  </div>
                ) : null}
              </div>
              <div className="col-span-6 truncate text-slate-600 sm:col-span-2 dark:text-slate-300">
                {category ? (
                  <span className="inline-flex items-center gap-2">
                    {category.color ? (
                      <span
                        aria-hidden
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                    ) : null}
                    {category.name}
                  </span>
                ) : (
                  <span className="italic text-slate-400">Uncategorized</span>
                )}
              </div>
              <div className="col-span-6 truncate text-slate-600 sm:col-span-2 dark:text-slate-300">
                {account?.name ?? (
                  <span className="italic text-slate-400">—</span>
                )}
              </div>
              <div className="col-span-6 sm:col-span-1">
                <span
                  className={clsx(
                    'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset',
                    TYPE_STYLES[tx.type],
                  )}
                >
                  {tx.type}
                </span>
              </div>
              <div
                className={clsx(
                  'col-span-12 text-right font-semibold tabular-nums sm:col-span-2',
                  isExpense
                    ? 'text-rose-600 dark:text-rose-400'
                    : tx.type === 'income'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-indigo-600 dark:text-indigo-400',
                )}
              >
                {isExpense ? '−' : tx.type === 'income' ? '+' : ''}
                {formatMoney(tx.amount, tx.currency)}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SortHeader({
  label,
  k,
  sortKey,
  sortDir,
  onSort,
  className,
}: {
  label: string;
  k: SortKey;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (k: SortKey) => void;
  className?: string;
}) {
  const active = sortKey === k;
  return (
    <button
      type="button"
      onClick={() => onSort(k)}
      className={clsx(
        'inline-flex items-center gap-1 text-left text-[11px] font-semibold uppercase tracking-wider transition-colors',
        active
          ? 'text-slate-800 dark:text-slate-100'
          : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
        className,
      )}
    >
      {label}
      <span aria-hidden className="text-[10px]">
        {active ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
      </span>
    </button>
  );
}