import { useEffect, useState } from 'react';
import type { HabitFrequency, HabitStatus } from '@/modules/habits';
import { useCreateHabit } from '@/modules/habits';
import { isApiError } from '@/lib/errors';

interface CreateHabitDialogProps {
  open: boolean;
  onClose: () => void;
}

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#06b6d4', '#0ea5e9',
];

const ICONS = ['📚', '💪', '🧘', '🏃', '💧', '🥗', '💊', '✍️', '🎯', '🎨', '🎵', '🌱', '😴', '🧹', '💼'];

export function CreateHabitDialog({ open, onClose }: CreateHabitDialogProps) {
  const createHabit = useCreateHabit();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [targetPerWeek, setTargetPerWeek] = useState<number | ''>('');
  const [color, setColor] = useState(COLORS[0]!);
  const [icon, setIcon] = useState('');
  const [reminderAt, setReminderAt] = useState('');
  const [status] = useState<HabitStatus>('active');

  useEffect(() => {
    if (!open) {
      setTitle('');
      setDescription('');
      setFrequency('daily');
      setTargetPerWeek('');
      setColor(COLORS[0]!);
      setIcon('');
      setReminderAt('');
    }
  }, [open]);

  if (!open) return null;

  const field = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';

  const errorMessage = createHabit.error
    ? isApiError(createHabit.error)
      ? createHabit.error.problem.detail || createHabit.error.problem.title || 'Could not save habit.'
      : createHabit.error.message
    : null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createHabit.mutate(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        frequency,
        targetPerWeek: typeof targetPerWeek === 'number' ? targetPerWeek : undefined,
        color,
        icon: icon || undefined,
        reminderAt: reminderAt || undefined,
        status,
      },
      { onSuccess: onClose },
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
        role="dialog"
        aria-modal="true"
        aria-label="Create habit"
      >
        <header className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">New Habit</h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:text-slate-700">✕</button>
        </header>

        {errorMessage ? (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {errorMessage}
          </p>
        ) : null}

        {/* Icon picker */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Icon (optional)</label>
          <div className="flex flex-wrap gap-2">
            {ICONS.map((ic) => (
              <button
                type="button"
                key={ic}
                onClick={() => setIcon(icon === ic ? '' : ic)}
                className={`text-xl rounded-lg p-1.5 transition-all ${icon === ic ? 'bg-indigo-100 ring-2 ring-indigo-400 dark:bg-indigo-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                {ic}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Habit name *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={field}
            placeholder="e.g. Read 20 minutes"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className={field}
            placeholder="Optional notes or motivation..."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Frequency</label>
            <select value={frequency} onChange={(e) => setFrequency(e.target.value as HabitFrequency)} className={field}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Target per week
            </label>
            <input
              type="number"
              min={1}
              max={7}
              value={targetPerWeek}
              onChange={(e) => setTargetPerWeek(e.target.value ? Number(e.target.value) : '')}
              className={field}
              placeholder="e.g. 5"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Color picker */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Color</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 transition-all ${color === c ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          </div>

          {/* Reminder */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Daily reminder (HH:MM)
            </label>
            <input
              type="time"
              value={reminderAt}
              onChange={(e) => setReminderAt(e.target.value)}
              className={field}
            />
          </div>
        </div>

        <footer className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createHabit.isPending || !title.trim()}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {createHabit.isPending ? 'Creating…' : 'Create Habit'}
          </button>
        </footer>
      </form>
    </div>
  );
}
