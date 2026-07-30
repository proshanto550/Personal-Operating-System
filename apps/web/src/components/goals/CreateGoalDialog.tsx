import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { GoalCadence, GoalPriority, GoalStatus } from '@/modules/goals';
import { useCreateGoal } from '@/modules/goals';
import { getAuthToken } from '@/lib/http';
import { isApiError } from '@/lib/errors';

interface CreateGoalDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CreateGoalDialog({ open, onClose }: CreateGoalDialogProps) {
  const createGoal = useCreateGoal();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cadence, setCadence] = useState<GoalCadence>('one_off');
  const [priority, setPriority] = useState<GoalPriority>('medium');
  const [status, setStatus] = useState<GoalStatus>('draft');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (!open) {
      setTitle('');
      setDescription('');
      setCadence('one_off');
      setPriority('medium');
      setStatus('draft');
      setStartDate('');
      setDueDate('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const signedIn = Boolean(getAuthToken());
  const errorMessage = createGoal.error
    ? isApiError(createGoal.error)
      ? createGoal.error.problem.detail || createGoal.error.problem.title
      : createGoal.error.message
    : null;

  const parseDateToIso = (dStr: string): string | undefined => {
    if (!dStr || !dStr.trim()) return undefined;
    const d = new Date(dStr);
    return isNaN(d.getTime()) ? undefined : d.toISOString();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createGoal.mutate(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        cadence,
        priority,
        status,
        startDate: parseDateToIso(startDate),
        dueDate: parseDateToIso(dueDate),
      },
      { onSuccess: onClose },
    );
  };

  const field =
    'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900"
        role="dialog"
        aria-modal="true"
        aria-label="Create goal"
      >
        <header className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            New goal
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close"
          >
            ✕
          </button>
        </header>

        {!signedIn ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            Sign in to save goals.{' '}
            <Link to="/login" className="font-semibold underline">
              Log in
            </Link>{' '}
            or{' '}
            <Link to="/signup" className="font-semibold underline">
              create an account
            </Link>
            .
          </p>
        ) : null}

        {errorMessage ? (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
            {errorMessage}
          </p>
        ) : null}

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Title
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={field}
            placeholder="e.g. Run a half marathon"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className={field}
            placeholder="Why does this matter?"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Cadence
            </label>
            <select value={cadence} onChange={(e) => setCadence(e.target.value as GoalCadence)} className={field}>
              <option value="one_off">One-off</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Priority
            </label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as GoalPriority)} className={field}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Status
            </label>
            <select value={status} onChange={(e) => setStatus(e.target.value as GoalStatus)} className={field}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Start date
            </label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={field} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Due date
            </label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={field} />
          </div>
        </div>

        <footer className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createGoal.isPending || !title.trim()}
            className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50"
          >
            {createGoal.isPending ? 'Creating…' : 'Create goal'}
          </button>
        </footer>
      </form>
    </div>
  );
}