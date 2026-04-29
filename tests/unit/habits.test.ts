import { describe, it, expect } from "vitest";
import { toggleHabitCompletion } from "@/lib/habits";
import type { Habit } from "@/types/habit";

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: "habit-1",
    userId: "user-1",
    name: "Drink Water",
    description: "Stay hydrated",
    frequency: "daily",
    createdAt: "2026-04-01T00:00:00.000Z",
    completions: [],
    ...overrides,
  };
}

describe("toggleHabitCompletion", () => {
  it("adds a completion date when the date is not present", () => {
    const habit = makeHabit({ completions: [] });
    const next = toggleHabitCompletion(habit, "2026-04-29");
    expect(next.completions).toContain("2026-04-29");
    expect(next.completions).toHaveLength(1);
  });

  it("removes a completion date when the date already exists", () => {
    const habit = makeHabit({ completions: ["2026-04-28", "2026-04-29"] });
    const next = toggleHabitCompletion(habit, "2026-04-29");
    expect(next.completions).not.toContain("2026-04-29");
    expect(next.completions).toContain("2026-04-28");
    expect(next.completions).toHaveLength(1);
  });

  it("does not mutate the original habit object", () => {
    const original = makeHabit({ completions: ["2026-04-28"] });
    const snapshotCompletions = [...original.completions];
    const next = toggleHabitCompletion(original, "2026-04-29");

    // Original arrays + objects are untouched.
    expect(original.completions).toEqual(snapshotCompletions);
    expect(original.completions).not.toBe(next.completions);
    expect(original).not.toBe(next);
  });

  it("does not return duplicate completion dates", () => {
    // Even if the input contains duplicates, the result is unique.
    const habit = makeHabit({
      completions: ["2026-04-28", "2026-04-28", "2026-04-27"],
    });
    const next = toggleHabitCompletion(habit, "2026-04-29");
    const unique = Array.from(new Set(next.completions));
    expect(next.completions).toHaveLength(unique.length);

    // Toggling a date already present + duplicated removes ALL copies.
    const habit2 = makeHabit({
      completions: ["2026-04-29", "2026-04-29", "2026-04-28"],
    });
    const next2 = toggleHabitCompletion(habit2, "2026-04-29");
    expect(next2.completions).not.toContain("2026-04-29");
  });
});
