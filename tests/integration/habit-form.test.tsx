import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: vi.fn(),
    push: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

import { HabitForm } from "@/components/habits/HabitForm";
import { HabitCard } from "@/components/habits/HabitCard";
import { toggleHabitCompletion, editHabit } from "@/lib/habits";
import { calculateCurrentStreak } from "@/lib/streaks";
import { getTodayString } from "@/lib/date";
import type { Habit } from "@/types/habit";

beforeEach(() => {
  window.localStorage.clear();
});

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

describe("habit form", () => {
  it("shows a validation error when habit name is empty", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<HabitForm submitLabel="Save habit" onSubmit={onSubmit} />);

    await user.click(screen.getByTestId("habit-save-button"));

    expect(await screen.findByText("Habit name is required")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("creates a new habit and renders it in the list", async () => {
    const user = userEvent.setup();
    let savedValues: { name: string; description: string; frequency: "daily" } | null = null;

    const { rerender } = render(
      <HabitForm
        submitLabel="Save habit"
        onSubmit={(v) => { savedValues = v; }}
      />,
    );

    await user.type(screen.getByTestId("habit-name-input"), "Drink Water");
    await user.type(screen.getByTestId("habit-description-input"), "Stay hydrated");
    await user.click(screen.getByTestId("habit-save-button"));

    expect(savedValues).not.toBeNull();
    expect(savedValues!.name).toBe("Drink Water");
    expect(savedValues!.frequency).toBe("daily");

    // Render the HabitCard that would appear in the list after creation.
    const newHabit: Habit = {
      id: "h-new",
      userId: "u1",
      name: savedValues!.name,
      description: savedValues!.description,
      frequency: "daily",
      createdAt: new Date().toISOString(),
      completions: [],
    };

    rerender(
      <HabitCard
        habit={newHabit}
        onToggleToday={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByTestId("habit-card-drink-water")).toBeInTheDocument();
  });

  it("edits an existing habit and preserves immutable fields", async () => {
    const user = userEvent.setup();

    const original: Habit = {
      id: "fixed-id",
      userId: "u1",
      name: "Drink Water",
      description: "Stay hydrated",
      frequency: "daily",
      createdAt: "2026-04-15T12:00:00.000Z",
      completions: ["2026-04-25", "2026-04-26"],
    };

    let submitted: { name: string; description: string; frequency: "daily" } | null = null;

    render(
      <HabitForm
        initialValues={{ name: original.name, description: original.description, frequency: "daily" }}
        submitLabel="Save changes"
        onSubmit={(v) => { submitted = v; }}
      />,
    );

    const nameInput = screen.getByTestId("habit-name-input") as HTMLInputElement;
    await user.clear(nameInput);
    await user.type(nameInput, "Drink Lots Of Water");
    await user.click(screen.getByTestId("habit-save-button"));

    expect(submitted).not.toBeNull();

    // Apply the edit through the domain function.
    const updated = editHabit(original, { name: submitted!.name });

    // Mutable fields change.
    expect(updated.name).toBe("Drink Lots Of Water");
    // Immutable fields are preserved per TRD §12.
    expect(updated.id).toBe(original.id);
    expect(updated.userId).toBe(original.userId);
    expect(updated.createdAt).toBe(original.createdAt);
    expect(updated.completions).toEqual(original.completions);
    expect(updated.frequency).toBe("daily");
  });

  it("deletes a habit only after explicit confirmation", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const habit = makeHabit();

    render(
      <HabitCard
        habit={habit}
        onToggleToday={vi.fn()}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />,
    );

    expect(screen.getByTestId("habit-card-drink-water")).toBeInTheDocument();

    // First click — delete button. onDelete must NOT be called yet.
    await user.click(screen.getByTestId("habit-delete-drink-water"));
    expect(onDelete).not.toHaveBeenCalled();

    // Confirm button appears.
    expect(screen.getByTestId("confirm-delete-button")).toBeInTheDocument();

    // Second click — confirm. Now onDelete fires.
    await user.click(screen.getByTestId("confirm-delete-button"));
    expect(onDelete).toHaveBeenCalledWith(habit);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("toggles completion and updates the streak display", async () => {
    const user = userEvent.setup();
    const today = getTodayString();

    let habit = makeHabit({ completions: [] });
    const onToggle = vi.fn((h: Habit) => { habit = toggleHabitCompletion(h, today); });

    const { rerender } = render(
      <HabitCard habit={habit} onToggleToday={onToggle} onEdit={vi.fn()} onDelete={vi.fn()} />,
    );

    expect(screen.getByTestId("habit-streak-drink-water")).toHaveTextContent("0");

    await user.click(screen.getByTestId("habit-complete-drink-water"));
    expect(onToggle).toHaveBeenCalledTimes(1);

    // Re-render with updated habit — simulates how DashboardView re-renders.
    rerender(
      <HabitCard habit={habit} onToggleToday={onToggle} onEdit={vi.fn()} onDelete={vi.fn()} />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("habit-streak-drink-water")).toHaveTextContent("1");
    });

    expect(calculateCurrentStreak(habit.completions, today)).toBe(1);
  });
});
