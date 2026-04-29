/**
 * Date helpers used across the app. All dates are represented as
 * `YYYY-MM-DD` strings to keep behavior deterministic across timezones
 * for the purposes of streak calculations.
 */

/**
 * Format a Date object as YYYY-MM-DD using its local time components.
 */
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Today, formatted as YYYY-MM-DD.
 */
export function getTodayString(): string {
  return formatDate(new Date());
}

/**
 * Convert a YYYY-MM-DD string to a Date (UTC midnight) — useful for
 * stable arithmetic between dates that ignores DST shifts.
 */
export function parseDate(date: string): Date {
  // Force UTC interpretation so arithmetic is timezone-independent.
  return new Date(`${date}T00:00:00.000Z`);
}

/**
 * Return the number of full calendar days between two YYYY-MM-DD strings.
 * Positive when `later` is after `earlier`.
 */
export function diffInDays(earlier: string, later: string): number {
  const e = parseDate(earlier).getTime();
  const l = parseDate(later).getTime();
  return Math.round((l - e) / (1000 * 60 * 60 * 24));
}
