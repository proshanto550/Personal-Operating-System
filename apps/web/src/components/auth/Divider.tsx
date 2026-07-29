/**
 * Divider — visual separator with centered label, used between OAuth and
 * email/password forms.
 */
export function Divider({ label = 'or' }: { label?: string }) {
  return (
    <div className="relative my-5" role="separator" aria-label={label}>
      <div className="absolute inset-0 flex items-center" aria-hidden>
        <div className="w-full border-t border-border/70 dark:border-slate-800" />
      </div>
      <div className="relative flex justify-center">
        <span className="bg-white/80 px-3 text-xs uppercase tracking-wider text-slate-500 backdrop-blur-sm dark:bg-slate-950/70 dark:text-slate-400">
          {label}
        </span>
      </div>
    </div>
  );
}