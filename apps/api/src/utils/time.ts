/**
 * Date / time helpers.
 * Always store UTC; format per-user in the client.
 */
export const now = (): Date => new Date();

export const toIso = (date: Date): string => date.toISOString();

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};
