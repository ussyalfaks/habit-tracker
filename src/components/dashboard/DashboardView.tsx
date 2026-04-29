"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Habit } from "@/types/habit";
import type { Session } from "@/types/auth";
import { currentSession, logout } from "@/lib/auth";
import { getHabits, setHabits } from "@/lib/storage";
import {
  createHabit,
  editHabit,
  toggleHabitCompletion,
} from "@/lib/habits";
import { getTodayString } from "@/lib/date";
import { HabitForm, type HabitFormValues } from "@/components/habits/HabitForm";
import { HabitCard } from "@/components/habits/HabitCard";

type DashboardState =
  | { mode: "list" }
  | { mode: "create" }
  | { mode: "edit"; habitId: string };

export function DashboardView() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [allHabits, setAllHabits] = useState<Habit[]>([]);
  const [state, setState] = useState<DashboardState>({ mode: "list" });
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage and protect the route.
  useEffect(() => {
    const sess = currentSession();
    if (!sess) {
      router.replace("/login");
      return;
    }
    setSession(sess);
    setAllHabits(getHabits());
    setHydrated(true);
  }, [router]);

  const userHabits = useMemo(() => {
    if (!session) return [];
    return allHabits.filter((h) => h.userId === session.userId);
  }, [allHabits, session]);

  const persistHabits = (next: Habit[]) => {
    setAllHabits(next);
    setHabits(next);
  };

  const handleCreate = (values: HabitFormValues) => {
    if (!session) return;
    const newHabit = createHabit({
      userId: session.userId,
      name: values.name,
      description: values.description,
    });
    persistHabits([...allHabits, newHabit]);
    setState({ mode: "list" });
  };

  const handleEdit = (id: string, values: HabitFormValues) => {
    const target = allHabits.find((h) => h.id === id);
    if (!target) return;
    const updated = editHabit(target, {
      name: values.name,
      description: values.description,
    });
    persistHabits(allHabits.map((h) => (h.id === id ? updated : h)));
    setState({ mode: "list" });
  };

  const handleDelete = (habit: Habit) => {
    persistHabits(allHabits.filter((h) => h.id !== habit.id));
  };

  const handleToggleToday = (habit: Habit) => {
    const today = getTodayString();
    const updated = toggleHabitCompletion(habit, today);
    persistHabits(allHabits.map((h) => (h.id === habit.id ? updated : h)));
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const editingHabit =
    state.mode === "edit"
      ? allHabits.find((h) => h.id === state.habitId)
      : undefined;

  if (!hydrated || !session) {
    return (
      <main
        data-testid="dashboard-page"
        className="mx-auto flex min-h-screen max-w-2xl items-center justify-center px-4 py-8"
      >
        <p className="text-sm text-slate-500">Loading…</p>
      </main>
    );
  }

  return (
    <main
      data-testid="dashboard-page"
      className="mx-auto min-h-screen w-full max-w-2xl px-4 py-6 sm:py-8"
    >
      <header className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Your habits
          </h1>
          <p className="text-sm text-slate-600">
            Signed in as <span className="font-medium">{session.email}</span>
          </p>
        </div>
        <button
          type="button"
          data-testid="auth-logout-button"
          onClick={handleLogout}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Log out
        </button>
      </header>

      {state.mode === "list" && (
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            data-testid="create-habit-button"
            onClick={() => setState({ mode: "create" })}
            className="inline-flex items-center justify-center rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            + New habit
          </button>
        </div>
      )}

      {state.mode === "create" && (
        <div className="mb-6">
          <h2 className="mb-2 text-lg font-semibold text-slate-900">
            Create habit
          </h2>
          <HabitForm
            submitLabel="Save habit"
            onSubmit={handleCreate}
            onCancel={() => setState({ mode: "list" })}
          />
        </div>
      )}

      {state.mode === "edit" && editingHabit && (
        <div className="mb-6">
          <h2 className="mb-2 text-lg font-semibold text-slate-900">
            Edit habit
          </h2>
          <HabitForm
            initialValues={{
              name: editingHabit.name,
              description: editingHabit.description,
              frequency: "daily",
            }}
            submitLabel="Save changes"
            onSubmit={(values) => handleEdit(editingHabit.id, values)}
            onCancel={() => setState({ mode: "list" })}
          />
        </div>
      )}

      {userHabits.length === 0 ? (
        <div
          data-testid="empty-state"
          className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center"
        >
          <h2 className="text-base font-semibold text-slate-900">
            No habits yet
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Tap “New habit” to add your first one.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {userHabits.map((habit) => (
            <li key={habit.id}>
              <HabitCard
                habit={habit}
                onToggleToday={handleToggleToday}
                onEdit={(h) => setState({ mode: "edit", habitId: h.id })}
                onDelete={handleDelete}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
