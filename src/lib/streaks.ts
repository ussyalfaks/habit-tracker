import { diffInDays, getTodayString } from "./date";

/**
 * Calculate the current streak for a habit, given its completion dates.
 *
 * Rules (per TRD §9):
 *   - completions contains YYYY-MM-DD strings
 *   - duplicates are removed before calculating
 *   - sort by date before logic
 *   - if today is not completed, current streak is 0
 *   - if today is completed, count consecutive calendar days backwards from today
 *
 * Examples:
 *   []                             -> 0
 *   [today]                        -> 1
 *   [today, yesterday]             -> 2
 *   [yesterday]                    -> 0
 *   [today, twoDaysAgo]            -> 1
 */
export function calculateCurrentStreak(
  completions: string[],
  today?: string,
): number {
  if (!Array.isArray(completions) || completions.length === 0) {
    return 0;
  }

  const reference = today ?? getTodayString();

  // Dedupe + sort ascending.
  const unique = Array.from(new Set(completions)).sort();

  // If today isn't included, streak is 0.
  if (!unique.includes(reference)) {
    return 0;
  }

  // Walk backwards from today, counting consecutive days.
  let streak = 0;
  const set = new Set(unique);

  // Step back day-by-day.
  let cursor = reference;
  while (set.has(cursor)) {
    streak += 1;

    // Compute previous calendar day in YYYY-MM-DD form.
    const previous = previousDay(cursor);
    // Sanity guard: we never walk more days than we have completions.
    if (diffInDays(previous, reference) > unique.length) {
      break;
    }
    cursor = previous;
  }

  return streak;
}

function previousDay(date: string): string {
  // Use UTC arithmetic to avoid DST drift.
  const d = new Date(`${date}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
