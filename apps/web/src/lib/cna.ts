import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Conditional class-name helper. Accepts anything `clsx` accepts (strings,
 * arrays, objects, falsy) and resolves Tailwind class conflicts via
 * tailwind-merge so the last-wins rule always picks correctly.
 */
export function cna(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
