import { cna } from '@/lib/cna';

type AvatarUploaderProps = {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  onChange?: (file: File) => void;
};

/**
 * AvatarUploader — circular preview with a "change" button that opens a file
 * picker. Lightweight, no upload logic — the parent handles the upload.
 */
export function AvatarUploader({
  src,
  name,
  size = 'lg',
  onChange,
}: AvatarUploaderProps) {
  const dims =
    size === 'sm'
      ? 'h-12 w-12 text-sm'
      : size === 'md'
        ? 'h-16 w-16 text-base'
        : 'h-24 w-24 text-2xl';

  const initials = name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="flex items-center gap-4">
      <div
        className={cna(
          'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-indigo-700 font-semibold text-white shadow-elevated',
          dims,
        )}
        aria-hidden
      >
        {src ? (
          <img
            src={src}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          initials || '?'
        )}
      </div>
      <div className="flex flex-col gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800">
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onChange?.(file);
            }}
          />
          Change photo
        </label>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          PNG, JPG, or GIF up to 2 MB.
        </p>
      </div>
    </div>
  );
}
