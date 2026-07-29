import {
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { ReactElement, ReactNode } from 'react';
import { cna } from '@/lib/cna';

type Anchor = 'start' | 'end';

/**
 * Lightweight Popover with click-outside dismissal.
 *
 * Pass a single child (the trigger element). The trigger gets
 * `aria-haspopup="menu"`, `aria-expanded`, and a click handler attached.
 * On mobile the popover anchors to the right edge of the trigger; on
 * desktop it falls through to the natural click + outside-detection flow.
 */
export function Popover({
  trigger,
  children,
  align = 'end',
  panelClassName,
}: {
  trigger: ReactElement;
  children: ReactNode;
  align?: Anchor;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Close on outside click + Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const cloned = isValidElement(trigger)
    ? cloneElement(trigger as ReactElement<{ onClick?: (e: React.MouseEvent) => void; 'aria-expanded'?: boolean; 'aria-haspopup'?: string }>, {
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          setOpen((v) => !v);
        },
        'aria-expanded': open,
        'aria-haspopup': 'menu',
      })
    : trigger;

  return (
    <div ref={wrapRef} className="relative">
      {cloned}
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          onClick={(e) => e.stopPropagation()}
          className={cna(
            'absolute top-full z-50 mt-2 min-w-[20rem] origin-top-right animate-fade-in rounded-xl border border-border/60 bg-white/95 shadow-2xl backdrop-blur-xl',
            'dark:border-slate-700 dark:bg-slate-900/95',
            align === 'end' ? 'right-0' : 'left-0',
            panelClassName,
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}