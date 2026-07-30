import type { HabitAnalytics } from '@/modules/habits';
import clsx from 'clsx';

interface HabitAnalyticsChartProps {
  data: HabitAnalytics[];
  color?: string;
}

export function HabitAnalyticsChart({ data, color = '#6366f1' }: HabitAnalyticsChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-slate-400">
        No data yet. Start completing habits!
      </div>
    );
  }

  const maxRate = 100;

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? `${parseInt(result[1]!, 16)}, ${parseInt(result[2]!, 16)}, ${parseInt(result[3]!, 16)}`
      : '99, 102, 241';
  };
  const rgb = hexToRgb(color);

  const avgRate = Math.round(data.reduce((sum, d) => sum + d.completionRate, 0) / data.length);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          Weekly Completion Rate
        </span>
        <span className="text-sm font-bold" style={{ color }}>
          Avg {avgRate}%
        </span>
      </div>

      <div className="flex items-end gap-1 h-32">
        {data.map((week, i) => {
          const heightPct = Math.max(2, (week.completionRate / maxRate) * 100);
          const isCurrentWeek = i === data.length - 1;

          return (
            <div
              key={week.weekStart}
              className="relative flex-1 flex flex-col items-center gap-1 group"
            >
              {/* Tooltip */}
              <div className="absolute bottom-full mb-1 hidden group-hover:flex flex-col items-center z-10">
                <div className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] text-slate-500">{week.weekLabel}</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {week.completionRate}%
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {week.completedDays}/{week.targetDays} days
                  </p>
                </div>
                <div className="w-2 h-2 rotate-45 border-b border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 -mt-1" />
              </div>

              {/* Bar */}
              <div
                className={clsx(
                  'w-full rounded-t-md transition-all',
                  isCurrentWeek ? 'opacity-100' : 'opacity-70',
                )}
                style={{
                  height: `${heightPct}%`,
                  backgroundColor:
                    week.completionRate >= 80
                      ? `rgba(${rgb}, 0.9)`
                      : week.completionRate >= 50
                        ? `rgba(${rgb}, 0.65)`
                        : `rgba(${rgb}, 0.35)`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Week labels */}
      <div className="flex gap-1 mt-1">
        {data.map((week, i) => (
          <div
            key={week.weekStart}
            className={clsx(
              'flex-1 text-center text-[9px] truncate',
              i === data.length - 1
                ? 'font-bold text-slate-700 dark:text-slate-300'
                : 'text-slate-400',
            )}
          >
            {week.weekLabel}
          </div>
        ))}
      </div>
    </div>
  );
}
