import type { Habit } from "@/types/habit";

/**
 * Toggle a completion date on a habit.
 *
 * Rules (per TRD §9):
 *   - if date does not exist in habit.completions, add it
 *   - if date already exists, remove it
 *   - the returned habit must not contain duplicate dates
 *   - the original input must NOT be mutated
 */
export function toggleHabitCompletion(habit: Habit, date: string): Habit {
  const existing = Array.isArray(habit.completions) ? habit.completions : [];
  const dedupedExisting = Array.from(new Set(existing));
  const has = dedupedExisting.includes(date);

  const nextCompletions = has
    ? dedupedExisting.filter((d) => d !== date)
    : [...dedupedExisting, date];

  return {
    ...habit,
    completions: Array.from(new Set(nextCompletions)).sort(),
  };
}

/**
 * Create a new habit object. id and createdAt are produced here so callers
 * don't need to think about them.
 */
export function createHabit(params: {
  userId: string;
  name: string;
  description?: string;
}): Habit {
  return {
    id: generateId(),
    userId: params.userId,
    name: params.name,
    description: params.description ?? "",
    frequency: "daily",
    createdAt: new Date().toISOString(),
    completions: [],
  };
}

/**
 * Apply edits to a habit, preserving immutable fields (id, userId, createdAt,
 * completions) per the TRD.
 */
export function editHabit(
  habit: Habit,
  changes: { name?: string; description?: string },
): Habit {
  return {
    ...habit,
    name: changes.name !== undefined ? changes.name : habit.name,
    description:
      changes.description !== undefined ? changes.description : habit.description,
    // Force-preserve immutable fields:
    id: habit.id,
    userId: habit.userId,
    createdAt: habit.createdAt,
    completions: habit.completions,
    frequency: "daily",
  };
}

function generateId(): string {
  // Use crypto.randomUUID when available, fall back to a timestamp+random combo.
  if (
    typeof crypto !== "undefined" &&
    typeof (crypto as Crypto).randomUUID === "function"
  ) {
    return (crypto as Crypto).randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
