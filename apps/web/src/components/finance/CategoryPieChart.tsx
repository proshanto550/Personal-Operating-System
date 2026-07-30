import { useMemo } from 'react';
import type { FinanceCategoryBreakdown } from '@/modules/finance';
import { formatMoneyCompact, parseMoney } from './format';

interface CategoryPieChartProps {
  data: FinanceCategoryBreakdown[];
  currency?: string;
  /** "expense" / "income" — used only for the empty state copy. */
  type?: 'expense' | 'income';
}

const FALLBACK_COLORS = [
  '#6366f1',
  '#ec4899',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#a855f7',
  '#ef4444',
];

interface Slice {
  name: string;
  value: number;
  pct: number;
  color: string;
}

export function CategoryPieChart({ data, currency = 'USD', type = 'expense' }: CategoryPieChartProps) {
  const { slices, total } = useMemo(() => {
    const sorted = [...data].sort((a, b) => parseMoney(b.amount) - parseMoney(a.amount));
    const sum = sorted.reduce((acc, d) => acc + parseMoney(d.amount), 0);
    const items: Slice[] = sorted.map((d, i) => ({
      name: d.categoryName,
      value: parseMoney(d.amount),
      pct: sum > 0 ? (parseMoney(d.amount) / sum) * 100 : 0,
      color: d.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length] ?? '#6366f1',
    }));
    return { slices: items, total: sum };
  }, [data]);

  if (slices.length === 0 || total === 0) {
    return (
      <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
        <p className="font-medium">No {type} data yet</p>
        <p className="mt-1 max-w-[14rem]">
          Once you log a few {type}s, we'll break them down by category.
        </p>
      </div>
    );
  }

  const size = 160;
  const stroke = 22;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative shrink-0 self-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="currentColor"
              className="text-slate-100 dark:text-slate-800"
              strokeWidth={stroke}
            />
            {slices.map((s, i) => {
              const len = (s.pct / 100) * circumference;
              const dashArray = `${len} ${circumference - len}`;
              const dashOffset = -offset;
              offset += len;
              return (
                <circle
                  key={`${s.name}-${i}`}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={s.color}
                  strokeWidth={stroke}
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                />
              );
            })}
          </g>
          <text
            x={size / 2}
            y={size / 2 - 4}
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400"
            style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1 }}
          >
            Total
          </text>
          <text
            x={size / 2}
            y={size / 2 + 14}
            textAnchor="middle"
            className="fill-slate-900 dark:fill-slate-50"
            style={{ fontSize: 16, fontWeight: 700 }}
          >
            {formatMoneyCompact(total, currency)}
          </text>
        </svg>
      </div>

      <ul className="flex-1 space-y-1.5">
        {slices.slice(0, 6).map((s, i) => (
          <li key={`${s.name}-${i}`} className="flex items-center gap-2 text-xs">
            <span
              aria-hidden
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            <span className="flex-1 truncate text-slate-700 dark:text-slate-200">
              {s.name}
            </span>
            <span className="tabular-nums font-medium text-slate-700 dark:text-slate-200">
              {s.pct.toFixed(0)}%
            </span>
            <span className="w-20 text-right tabular-nums text-slate-500 dark:text-slate-400">
              {formatMoneyCompact(s.value, currency)}
            </span>
          </li>
        ))}
        {slices.length > 6 ? (
          <li className="pl-4 text-[11px] text-slate-500 dark:text-slate-400">
            +{slices.length - 6} more
          </li>
        ) : null}
      </ul>
    </div>
  );
}