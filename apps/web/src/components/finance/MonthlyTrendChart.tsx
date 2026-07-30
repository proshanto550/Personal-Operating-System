import { useMemo } from 'react';
import type { FinanceMonthlySummary } from '@/modules/finance';
import { formatMoneyCompact, parseMoney } from './format';

interface MonthlyTrendChartProps {
  months: FinanceMonthlySummary[];
  currency?: string;
}

/**
 * Lightweight income vs expense chart rendered as SVG. Income bars go
 * upward (positive Y), expense bars go downward — gives an at-a-glance
 * sense of cashflow without needing a charting library.
 */
export function MonthlyTrendChart({ months, currency = 'USD' }: MonthlyTrendChartProps) {
  const { w, h, bars, totalIncome, totalExpense } = useMemo(() => {
    const width = 560;
    const height = 220;
    const padX = 32;
    const padY = 24;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const income = months.map((m) => parseMoney(m.income));
    const expense = months.map((m) => parseMoney(m.expense));
    const maxV = Math.max(1, ...income, ...expense);
    const n = months.length || 1;
    const slot = innerW / n;
    const barW = Math.max(8, Math.min(28, slot * 0.36));
    const gap = 2;

    const items = months.map((m, i) => {
      const inc = parseMoney(m.income);
      const exp = parseMoney(m.expense);
      const incH = (inc / maxV) * (innerH / 2);
      const expH = (exp / maxV) * (innerH / 2);
      const cx = padX + slot * i + slot / 2;
      const base = padY + innerH / 2;
      return {
        month: m.month,
        incomeX: cx - barW - gap,
        expenseX: cx + gap,
        barW,
        incomeY: base - incH,
        expenseY: base,
        incomeH: incH,
        expenseH: expH,
        label: shortMonth(m.month),
      };
    });

    return {
      w: width,
      h: height,
      bars: items,
      totalIncome: income.reduce((a, b) => a + b, 0),
      totalExpense: expense.reduce((a, b) => a + b, 0),
    };
  }, [months]);

  if (months.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
        Not enough data for a trend chart yet.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Expense
          </span>
        </div>
        <div className="flex items-center gap-3 tabular-nums">
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            {formatMoneyCompact(totalIncome, currency)}
          </span>
          <span className="font-semibold text-rose-600 dark:text-rose-400">
            {formatMoneyCompact(totalExpense, currency)}
          </span>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height="auto"
        role="img"
        aria-label="Monthly income vs expense trend"
        className="overflow-visible"
      >
        <line
          x1={32}
          x2={w - 32}
          y1={h / 2}
          y2={h / 2}
          className="stroke-slate-200 dark:stroke-slate-700"
          strokeWidth={1}
        />
        {bars.map((b, i) => (
          <g key={`${b.month}-${i}`}>
            <rect
              x={b.incomeX}
              y={b.incomeY}
              width={b.barW}
              height={b.incomeH}
              rx={3}
              fill="#10b981"
            />
            <rect
              x={b.expenseX}
              y={b.expenseY}
              width={b.barW}
              height={b.expenseH}
              rx={3}
              fill="#f43f5e"
            />
            <text
              x={b.incomeX + b.barW + 4}
              y={h - 6}
              textAnchor="middle"
              style={{ fontSize: 10 }}
              className="fill-slate-500 dark:fill-slate-400"
            >
              {b.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function shortMonth(yyyymm: string): string {
  const [y, m] = yyyymm.split('-').map((s) => Number(s));
  if (!y || !m) return yyyymm;
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString(undefined, { month: 'short' });
}