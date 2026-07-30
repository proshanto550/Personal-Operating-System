import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { isApiError } from '@/lib/errors';
import {
  type CreateTransactionPayload,
  type FinanceAccount,
  type FinanceCategory,
  type TransactionType,
  useCreateTransaction,
} from '@/modules/finance';
import { todayIso } from './format';

interface CreateTransactionDialogProps {
  open: boolean;
  onClose: () => void;
  accounts: FinanceAccount[];
  categories: FinanceCategory[];
  defaultCurrency?: string;
}

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfer' },
];

export function CreateTransactionDialog({
  open,
  onClose,
  accounts,
  categories,
  defaultCurrency = 'USD',
}: CreateTransactionDialogProps) {
  const create = useCreateTransaction();

  const [type, setType] = useState<TransactionType>('expense');
  const [accountId, setAccountId] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [currency, setCurrency] = useState<string>(defaultCurrency);
  const [occurredOn, setOccurredOn] = useState<string>(todayIso());
  const [payee, setPayee] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (!open) {
      setType('expense');
      setAccountId(accounts[0]?.id ?? '');
      setCategoryId('');
      setAmount('');
      setCurrency(defaultCurrency);
      setOccurredOn(todayIso());
      setPayee('');
      setNotes('');
    } else if (!accountId && accounts[0]) {
      setAccountId(accounts[0].id);
    }
  }, [open, accounts, defaultCurrency, accountId]);

  if (!open) return null;

  const field =
    'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';

  const errorMessage = create.error
    ? isApiError(create.error)
      ? create.error.problem.detail || create.error.problem.title || 'Could not save transaction.'
      : create.error.message
    : null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId) return;
    if (!amount.trim()) return;
    const payload: CreateTransactionPayload = {
      accountId,
      type,
      amount: amount.trim(),
      currency: currency.trim().toUpperCase() || 'USD',
      occurredOn,
      payee: payee.trim() || undefined,
      notes: notes.trim() || undefined,
      categoryId: type === 'transfer' ? null : categoryId || null,
    };
    create.mutate(payload, { onSuccess: onClose });
  };

  const filteredCategories = categories.filter((c) => {
    if (type === 'expense') return c.monthlyBudget !== null || true;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
        role="dialog"
        aria-modal="true"
        aria-label="Log transaction"
      >
        <header className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Log transaction
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-slate-400 hover:text-slate-700"
          >
            ✕
          </button>
        </header>

        {errorMessage ? (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {errorMessage}
          </p>
        ) : null}

        {/* Type segmented control */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Type
          </label>
          <div className="inline-flex rounded-md border border-slate-300 p-0.5 dark:border-slate-700">
            {TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setType(opt.value)}
                className={clsx(
                  'rounded px-3 py-1.5 text-xs font-semibold transition-colors',
                  type === opt.value
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Amount *
            </label>
            <input
              required
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={field}
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Currency
            </label>
            <input
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value.toUpperCase().slice(0, 3))}
              maxLength={3}
              className={field}
              placeholder="USD"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Account *
            </label>
            <select
              required
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className={field}
            >
              <option value="" disabled>
                Choose an account…
              </option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.currency})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Date *
            </label>
            <input
              required
              type="date"
              value={occurredOn}
              onChange={(e) => setOccurredOn(e.target.value)}
              className={field}
            />
          </div>
        </div>

        {type !== 'transfer' ? (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={field}
            >
              <option value="">Uncategorized</option>
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Payee
          </label>
          <input
            value={payee}
            onChange={(e) => setPayee(e.target.value)}
            className={field}
            placeholder="e.g. Whole Foods, Acme Inc"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={field}
            placeholder="Optional context…"
          />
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
            disabled={create.isPending || !accountId || !amount.trim()}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {create.isPending ? 'Saving…' : 'Save transaction'}
          </button>
        </footer>
      </form>
    </div>
  );
}