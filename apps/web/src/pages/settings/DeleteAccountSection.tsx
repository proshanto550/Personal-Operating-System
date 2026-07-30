import { useState } from 'react';
import { SettingsSection, ConfirmDialog } from '@/components/settings';

/**
 * DeleteAccountSection — danger zone. Requires typing the user's email to
 * confirm. The actual API call is intentionally stubbed.
 */
export function DeleteAccountSection() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [transfer, setTransfer] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const expectedEmail = 'you@example.com'; // would normally come from session

  const onDelete = () => {
    if (confirm.trim().toLowerCase() !== expectedEmail) {
      setErr(`Type "${expectedEmail}" to confirm.`);
      return;
    }
    setOpen(false);
    setErr(null);
    // Real call would POST /api/v1/auth/delete or similar.
    alert('Delete request submitted. Check your email to finalize.');
  };

  return (
    <>
      <SettingsSection
        id="delete"
        title="Delete account"
        description="Permanently delete your account, data, and integrations. This is not reversible."
      >
        <div className="rounded-xl border-2 border-rose-200/80 bg-rose-50/60 p-5 dark:border-rose-500/30 dark:bg-rose-500/5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
              <svg
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden
              >
                <path
                  fillRule="evenodd"
                  d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a1 1 0 011 1v4a1 1 0 11-2 0V6a1 1 0 011-1zm0 9a1 1 0 100-2 1 1 0 000 2z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-semibold text-rose-700 dark:text-rose-300">
                This will permanently delete your account
              </p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-rose-700/80 dark:text-rose-300/80">
                <li>Your profile, settings, and preferences</li>
                <li>All tasks, habits, goals, notes, and projects</li>
                <li>All financial, health, and study records</li>
                <li>All integrations and connected accounts</li>
              </ul>

              <label className="mt-4 flex items-center gap-2 text-sm text-rose-800 dark:text-rose-200">
                <input
                  type="checkbox"
                  checked={transfer}
                  onChange={(e) => setTransfer(e.target.checked)}
                  className="h-4 w-4 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
                />
                Transfer ownership of shared projects to a teammate first
              </label>

              <button
                type="button"
                onClick={() => setOpen(true)}
                className="mt-4 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 px-4 py-2 text-sm font-semibold text-white shadow-elevated hover:shadow-glow"
              >
                Delete my account
              </button>
            </div>
          </div>
        </div>
      </SettingsSection>

      <ConfirmDialog
        open={open}
        title="Delete your account?"
        description="This is a permanent action. You'll receive an email confirmation link."
        confirmLabel="Delete forever"
        cancelLabel="Keep my account"
        destructive
        onCancel={() => {
          setOpen(false);
          setErr(null);
          setConfirm('');
        }}
        onConfirm={onDelete}
        content={
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              To confirm, type your email address:
              <br />
              <strong className="text-slate-900 dark:text-white">{expectedEmail}</strong>
            </p>
            <input
              type="email"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                setErr(null);
              }}
              placeholder="Type your email"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {err && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{err}</p>
            )}
          </div>
        }
      />
    </>
  );
}
