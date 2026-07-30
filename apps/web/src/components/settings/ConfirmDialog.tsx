import { useEffect, useRef } from 'react';
import { cna } from '@/lib/cna';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  content?: React.ReactNode;
};

/**
 * ConfirmDialog — minimal modal used for destructive actions.
 * Built on a native <dialog> for accessibility + focus trapping.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive,
  onConfirm,
  onCancel,
  content,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onCancel}
      className="rounded-2xl border border-slate-200/70 bg-white p-0 shadow-2xl backdrop:bg-slate-900/40 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="w-[min(90vw,420px)] p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>
        {description && (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {description}
          </p>
        )}
        {content && <div className="mt-4">{content}</div>}
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cna(
              'rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5',
              destructive
                ? 'bg-gradient-to-r from-rose-600 to-rose-700 hover:shadow-glow'
                : 'bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 hover:shadow-glow',
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
