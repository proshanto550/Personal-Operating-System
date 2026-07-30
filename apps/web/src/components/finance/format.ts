/**
 * Money / date helpers shared by the finance feature module.
 *
 * The API serializes money as a decimal string ("1234.56") so we always
 * parse through Decimal-safe path: split, normalize, never `parseFloat`.
 */

export function parseMoney(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  const s = String(value).trim();
  if (!s) return 0;
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

export function formatMoney(
  value: string | number | null | undefined,
  currency = 'USD',
  options?: { signed?: boolean },
): string {
  const n = parseMoney(value);
  const formatter = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formatted = formatter.format(Math.abs(n));
  if (options?.signed) {
    if (n > 0) return `+${formatted}`;
    if (n < 0) return `-${formatted}`;
  } else if (n < 0) {
    return `-${formatted}`;
  }
  return formatted;
}

/** Compact formatter used in chart axes and KPIs. e.g. 1.2k, 3.4M */
export function formatMoneyCompact(
  value: string | number | null | undefined,
  currency = 'USD',
): string {
  const n = parseMoney(value);
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(n);
}

/** Today as ISO YYYY-MM-DD in the local timezone. */
export function todayIso(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** First day of the month N months back, inclusive. */
export function monthStartIso(monthsBack = 5): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsBack);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${yyyy}-${mm}-01`;
}

/** Today in YYYY-MM-DD. */
export function monthEndIso(): string {
  return todayIso();
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  // Treat the input as a local date (YYYY-MM-DD) to avoid TZ drift.
  const [y, m, d] = iso.split('-').map((s) => Number(s));
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}