import clsx from 'clsx';
import type { FinanceBudget, FinanceCategory, FinanceCategoryBreakdown } from '@/modules/finance';
import { formatMoney, parseMoney } from './format';

interface BudgetCardProps {
  budget: FinanceBudget;
  categories: FinanceCategory[];
  spent?: number; // pre-aggregated spend for this budget's category within its period
  onEdit?: (b: FinanceBudget) => void;
  onDelete?: (b: FinanceBudget) => void;
}

/**
 * Renders one budget row with a usage progress bar. The caller can pre-aggregate
 * the spend so the card stays a dumb component.
 */
export function BudgetCard({
  budget,
  categories,
  spent,
  onEdit,
  onDelete,
}: BudgetCardProps) {
  const category =
    budget.categoryId !== null
      ? categories.find((c) => c.id === budget.categoryId) ?? null
      : null;

  const total = parseMoney(budget.amount);
  const used = typeof spent === 'number' ? spent : 0;
  const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
  const over = total > 0 && used > total;

  return (
    <div
      className={clsx(
        'rounded-xl border bg-white p-4 shadow-sm dark:bg-slate-900',
        over
          ? 'border-rose-300 dark:border-rose-900'
          : 'border-slate-200 dark:border-slate-700',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {category?.color ? (
              <span
                aria-hidden
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: category.color }}
              />
            ) : null}
            <h4 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {category?.name ?? 'Overall budget'}
            </h4>
          </div>
          <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {budget.period} · {formatRange(budget.startsOn, budget.endsOn)}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {onEdit ? (
            <button
              type="button"
              onClick={() => onEdit(budget)}
              className="rounded p-1 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Edit budget"
            >
              ✎
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(budget)}
              className="rounded p-1 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Delete budget"
            >
              ✕
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
          {formatMoney(used)}
        </span>
        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          of {formatMoney(total)}
        </span>
      </div>

      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={clsx(
            'h-full rounded-full transition-all',
            over
              ? 'bg-rose-500'
              : pct > 80
                ? 'bg-amber-500'
                : 'bg-emerald-500',
          )}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-1 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
        {pct}% used{over ? ` · ${formatMoney(used - total)} over` : ''}
      </div>
    </div>
  );
}

function formatRange(start: string, end: string | null): string {
  if (!end) return `from ${start}`;
  return `${start} → ${end}`;
}

/**
 * Quick helper: turn a category breakdown array into a per-category
 * spend map for the same window so BudgetCard consumers don't have
 * to redo the lookup themselves.
 */
export function buildCategorySpendMap(
  breakdown: FinanceCategoryBreakdown[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const row of breakdown) {
    if (row.categoryId !== null) {
      out[row.categoryId] = (out[row.categoryId] ?? 0) + parseMoney(row.amount);
    }
  }
  return out;
}