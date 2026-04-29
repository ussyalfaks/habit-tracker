import type { User, Session } from "@/types/auth";
import type { Habit } from "@/types/habit";

/**
 * Local storage adapter. All keys are namespaced under `habit-tracker-*` per
 * the TRD §5 persistence contract.
 */
export const STORAGE_KEYS = {
  users: "habit-tracker-users",
  session: "habit-tracker-session",
  habits: "habit-tracker-habits",
} as const;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Swallow quota / serialization errors deterministically.
  }
}

export function getUsers(): User[] {
  return readJSON<User[]>(STORAGE_KEYS.users, []);
}

export function setUsers(users: User[]): void {
  writeJSON(STORAGE_KEYS.users, users);
}

export function getSession(): Session | null {
  return readJSON<Session | null>(STORAGE_KEYS.session, null);
}

export function setSession(session: Session | null): void {
  writeJSON(STORAGE_KEYS.session, session);
}

export function clearSession(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(STORAGE_KEYS.session);
}

export function getHabits(): Habit[] {
  return readJSON<Habit[]>(STORAGE_KEYS.habits, []);
}

export function setHabits(habits: Habit[]): void {
  writeJSON(STORAGE_KEYS.habits, habits);
}

export function getHabitsForUser(userId: string): Habit[] {
  return getHabits().filter((h) => h.userId === userId);
}
