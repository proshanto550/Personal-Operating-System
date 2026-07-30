import { useMemo } from 'react';
import clsx from 'clsx';
import type { HabitLog } from '@/modules/habits';

interface HabitHeatmapProps {
  logs: HabitLog[];
  color?: string;
  weeks?: number;
}

function getDateGrid(weeks: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cells: Date[] = [];

  // Align to Sunday
  const startOffset = today.getDay();
  const start = new Date(today);
  start.setDate(today.getDate() - startOffset - (weeks - 1) * 7);

  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push(d);
  }
  return cells;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function HabitHeatmap({ logs, color = '#6366f1', weeks = 12 }: HabitHeatmapProps) {
  const grid = useMemo(() => getDateGrid(weeks), [weeks]);

  const logMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const log of logs) {
      m.set(log.occurredOn, log.count);
    }
    return m;
  }, [logs]);

  const getIntensity = (count: number | undefined) => {
    if (!count) return 0;
    if (count >= 3) return 4;
    if (count >= 2) return 3;
    return 2;
  };

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? `${parseInt(result[1]!, 16)}, ${parseInt(result[2]!, 16)}, ${parseInt(result[3]!, 16)}`
      : '99, 102, 241';
  };

  const rgb = hexToRgb(color);

  return (
    <div className="select-none">
      <div className="flex gap-1">
        {/* Weekday labels */}
        <div className="flex flex-col gap-1 pr-1">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="flex h-4 w-6 items-center text-[9px] font-medium text-slate-400"
            >
              {d[0]}
            </div>
          ))}
        </div>

        {/* Grid columns (each col = 1 week) */}
        <div className="flex gap-1 flex-1 overflow-x-auto">
          {Array.from({ length: weeks }).map((_, wi) => {
            const weekCells = grid.slice(wi * 7, wi * 7 + 7);
            return (
              <div key={wi} className="flex flex-col gap-1">
                {weekCells.map((date) => {
                  const dateStr = date.toISOString().slice(0, 10);
                  const count = logMap.get(dateStr);
                  const intensity = getIntensity(count);
                  const isFuture = date > new Date();

                  return (
                    <div
                      key={dateStr}
                      title={`${dateStr}${count ? ` · ${count} completion${count > 1 ? 's' : ''}` : ''}`}
                      className={clsx(
                        'h-4 w-4 rounded-sm transition-transform hover:scale-110',
                        isFuture ? 'opacity-20' : '',
                        intensity === 0 ? 'bg-slate-100 dark:bg-slate-800' : '',
                      )}
                      style={
                        intensity > 0
                          ? {
                              backgroundColor: `rgba(${rgb}, ${0.2 + intensity * 0.2})`,
                            }
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-slate-400">
        <span>Less</span>
        {[0, 2, 3, 4].map((level) => (
          <div
            key={level}
            className="h-3 w-3 rounded-sm"
            style={{
              backgroundColor:
                level === 0
                  ? undefined
                  : `rgba(${rgb}, ${0.2 + level * 0.2})`,
            }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
