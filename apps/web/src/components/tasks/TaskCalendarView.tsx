import { useMemo, useState } from 'react';
import type { Task } from '@/modules/tasks';
import clsx from 'clsx';

interface TaskCalendarViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

export function TaskCalendarView({ tasks, onSelectTask }: TaskCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const tasksByDay = useMemo(() => {
    const map = new Map<number, Task[]>();
    for (const t of tasks) {
      if (!t.dueDate) continue;
      const d = new Date(t.dueDate);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        const list = map.get(day) ?? [];
        list.push(t);
        map.set(day, list);
      }
    }
    return map;
  }, [tasks, year, month]);

  const monthName = currentDate.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{monthName}</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevMonth}
            className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => setCurrentDate(new Date())}
            className="rounded-md bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-300"
          >
            Today
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Next →
          </button>
        </div>
      </header>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 gap-1 border-b border-slate-200 pb-2 text-center text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div>Sun</div>
        <div>Mon</div>
        <div>Tue</div>
        <div>Wed</div>
        <div>Thu</div>
        <div>Fri</div>
        <div>Sat</div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 pt-2">
        {/* Leading empty slots */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="h-28 rounded-lg bg-slate-50/50 dark:bg-slate-900/20" />
        ))}

        {/* Month days */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dayTasks = tasksByDay.get(day) ?? [];
          const isToday =
            new Date().getDate() === day &&
            new Date().getMonth() === month &&
            new Date().getFullYear() === year;

          return (
            <div
              key={day}
              className={clsx(
                'flex h-28 flex-col rounded-lg border p-1.5 transition-colors overflow-hidden',
                isToday
                  ? 'border-sky-500 bg-sky-50/30 dark:bg-sky-950/20'
                  : 'border-slate-100 bg-white dark:border-slate-800/60 dark:bg-slate-900',
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={clsx(
                    'flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold',
                    isToday
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-700 dark:text-slate-300',
                  )}
                >
                  {day}
                </span>
                {dayTasks.length > 0 ? (
                  <span className="text-[10px] font-semibold text-slate-400">
                    {dayTasks.length} task{dayTasks.length > 1 ? 's' : ''}
                  </span>
                ) : null}
              </div>

              {/* Tasks list inside day cell */}
              <div className="flex-1 space-y-1 overflow-y-auto">
                {dayTasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => onSelectTask(t)}
                    className="cursor-pointer truncate rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-medium text-sky-900 hover:bg-sky-200 dark:bg-sky-900/60 dark:text-sky-200"
                    title={t.title}
                  >
                    {t.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
