"use client";

import { useState } from "react";
import type { Habit } from "@/types/habit";
import { getHabitSlug } from "@/lib/slug";
import { calculateCurrentStreak } from "@/lib/streaks";
import { getTodayString } from "@/lib/date";

export function HabitCard({
  habit,
  onToggleToday,
  onEdit,
  onDelete,
}: {
  habit: Habit;
  onToggleToday: (habit: Habit) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
}) {
  const slug = getHabitSlug(habit.name);
  const today = getTodayString();
  const isCompletedToday = habit.completions.includes(today);
  const streak = calculateCurrentStreak(habit.completions, today);
  const [confirming, setConfirming] = useState(false);

  return (
    <article
      data-testid={`habit-card-${slug}`}
      className={`rounded-lg border p-4 shadow-sm transition ${
        isCompletedToday
          ? "border-emerald-300 bg-emerald-50"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {habit.name}
          </h3>
          {habit.description && (
            <p className="mt-1 text-sm text-slate-600">{habit.description}</p>
          )}
          <p className="mt-2 text-sm text-slate-700">
            <span className="font-medium">Streak:</span>{" "}
            <span data-testid={`habit-streak-${slug}`}>{streak}</span>
          </p>
        </div>
        <button
          type="button"
          data-testid={`habit-complete-${slug}`}
          onClick={() => onToggleToday(habit)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
            isCompletedToday
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
          aria-pressed={isCompletedToday}
        >
          {isCompletedToday ? "Done today ✓" : "Mark done"}
        </button>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          data-testid={`habit-edit-${slug}`}
          onClick={() => onEdit(habit)}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Edit
        </button>
        {!confirming ? (
          <button
            type="button"
            data-testid={`habit-delete-${slug}`}
            onClick={() => setConfirming(true)}
            className="rounded-md border border-red-200 bg-white px-3 py-1 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Delete
          </button>
        ) : (
          <div
            role="dialog"
            aria-label="Confirm delete"
            className="flex items-center gap-2"
          >
            <span className="text-sm text-slate-700">Are you sure?</span>
            <button
              type="button"
              data-testid="confirm-delete-button"
              onClick={() => {
                onDelete(habit);
                setConfirming(false);
              }}
              className="rounded-md bg-red-600 px-3 py-1 text-sm font-semibold text-white hover:bg-red-700"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
